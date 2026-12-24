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
