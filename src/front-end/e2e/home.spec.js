import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('home page loads', async ({ page }) => {
  await expect(page).toHaveTitle('signal-forge')
  await expect(page.getByRole('heading', { name: 'Signal Forge' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Upload' })).toBeVisible()
})

test('user can browse and select a file', async ({ page }) => {
  // Clicking the input opens the browser's real file picker.
  const pickerOpened = page.waitForEvent('filechooser')
  await page.getByLabel('Select test file:').click()
  const picker = await pickerOpened

  await picker.setFiles({
    name: 'run_1.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('time,temp\n0,21.5\n'),
  })

  // Browsers hide the real folder and always report C:\fakepath\<name>.
  await expect(page.getByLabel('Select test file:')).toHaveValue(/run_1\.csv$/)
})

// The tests below need the backend and Postgres running (scripts/dev-start-up.sh).
// The messages are browser alerts, so collect them and click OK on each one.
function collectAlerts(page) {
  const alerts = []
  page.on('dialog', async (dialog) => {
    alerts.push(dialog.message())
    await dialog.accept()
  })
  return alerts
}

async function fillRequiredFields(page) {
  await page.getByLabel('Enter Time and Date Test was Executed:').fill('2026-12-27T15:30')
  await page.getByPlaceholder('Enter Test Stand...').fill('Stand A')
  await page.getByPlaceholder('Enter Test Type...').fill('hot fire')
  await page.getByPlaceholder('Enter Operator Name...').fill('Sam')
}

test('an uploaded csv can be found in the list and downloaded unchanged', async ({ page }) => {
  const alerts = collectAlerts(page)
  const input = page.getByLabel('Select test file:')
  const fileName = `e2e_run_${Date.now()}.csv` // Unique, so the search finds only this run.
  const content = 'time,temp\n0,21.5\n'

  // Upload: shows a success message, then the page reloads and clears the input.
  await fillRequiredFields(page)
  await input.setInputFiles({
    name: fileName,
    mimeType: 'text/csv',
    buffer: Buffer.from(content),
  })
  await page.getByRole('button', { name: 'Upload' }).click()
  await expect.poll(() => alerts).toEqual(['Upload successful'])
  await expect(input).toHaveValue('')

  // Search: shows only this run.
  await page.getByLabel('File Name:').fill(fileName)
  await page.getByRole('button', { name: 'Search' }).click()
  const rows = page.locator('.data-table tbody tr')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText(fileName)
  const id = await rows.first().getByRole('cell').first().textContent()

  // Download: same name and content as the uploaded file.
  await page.getByLabel('Enter Test ID:').fill(id)
  const downloadStarted = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download' }).click()
  const download = await downloadStarted
  expect(download.suggestedFilename()).toBe(fileName)
  expect(await readFile(await download.path(), 'utf8')).toBe(content)
})

test('downloading an id that does not exist shows the reason', async ({ page }) => {
  const alerts = collectAlerts(page)

  await page.getByLabel('Enter Test ID:').fill('999999999')
  await page.getByRole('button', { name: 'Download' }).click()

  await expect.poll(() => alerts).toEqual(['File not found'])
})

test('clicking Download with no id asks for one', async ({ page }) => {
  const alerts = collectAlerts(page)

  await page.getByRole('button', { name: 'Download' }).click()

  await expect.poll(() => alerts).toEqual(['Must enter an test id to download file'])
})

test('uploading a file that is not a csv shows the reason', async ({ page }) => {
  const alerts = collectAlerts(page)

  await fillRequiredFields(page)
  await page.getByLabel('Select test file:').setInputFiles({
    name: 'photo.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not a csv'),
  })
  await page.getByRole('button', { name: 'Upload' }).click()

  await expect.poll(() => alerts).toEqual(['Error: Invalid file type must be a csv'])
})

test('clicking Upload with no file asks for one', async ({ page }) => {
  const alerts = collectAlerts(page)

  await fillRequiredFields(page)
  await page.getByRole('button', { name: 'Upload' }).click()

  await expect.poll(() => alerts).toEqual(['Error: Please select a file first.'])
})

test('leaving a required field empty stops the upload and points to the field', async ({ page }) => {
  const uploads = []
  page.on('request', (request) => {
    if (request.url().includes('/api/upload_file')) uploads.push(request.url())
  })
  const testStand = page.getByPlaceholder('Enter Test Stand...')

  await fillRequiredFields(page)
  await testStand.fill('')
  await page.getByLabel('Select test file:').setInputFiles({
    name: 'e2e_run.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('time,temp\n0,21.5\n'),
  })
  await page.getByRole('button', { name: 'Upload' }).click()

  // The browser moves to the empty field and shows its own "fill out this field" message.
  await expect(testStand).toBeFocused()
  expect(await testStand.evaluate((field) => field.validity.valueMissing)).toBe(true)
  expect(uploads).toEqual([])
})
