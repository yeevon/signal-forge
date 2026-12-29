import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DownloadTestFile from './download-test'

let clickedLink

beforeEach(() => {
  clickedLink = null
  window.alert = jest.fn()
  globalThis.fetch = jest.fn()
  jest.spyOn(console, 'log').mockImplementation(() => {})
  jest.spyOn(console, 'error').mockImplementation(() => {})
  // jsdom can't download files, so record the link the component clicks instead.
  URL.createObjectURL = jest.fn(() => 'blob:test-file')
  URL.revokeObjectURL = jest.fn()
  jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
    clickedLink = this
  })
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('DownloadTestFile', () => {
  test('downloads the file for the id under its original name', async () => {
    const user = userEvent.setup()
    const blob = new Blob(['time,temp\n0,21.5\n'])
    fetch.mockResolvedValue({
      ok: true,
      headers: new Map([['Content-Disposition', "attachment; filename*=UTF-8''run%201.csv"]]),
      blob: async () => blob,
    })
    render(<DownloadTestFile />)

    await user.type(screen.getByLabelText('Enter Test ID:'), '15')
    await user.click(screen.getByRole('button', { name: 'Download' }))

    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/api/download_test?id=15')
    expect(URL.createObjectURL).toHaveBeenCalledWith(blob)
    expect(clickedLink.href).toBe('blob:test-file')
    expect(clickedLink.download).toBe('run 1.csv')
    expect(window.alert).not.toHaveBeenCalled()
  })

  test('asks for an id when none is entered', async () => {
    const user = userEvent.setup()
    render(<DownloadTestFile />)

    await user.click(screen.getByRole('button', { name: 'Download' }))

    expect(window.alert).toHaveBeenCalledWith('Must enter an test id to download file')
    expect(fetch).not.toHaveBeenCalled()
  })

  test('shows the reason when the file is not found', async () => {
    const user = userEvent.setup()
    fetch.mockResolvedValue({ ok: false, json: async () => ({ detail: 'File not found' }) })
    render(<DownloadTestFile />)

    await user.type(screen.getByLabelText('Enter Test ID:'), '999')
    await user.click(screen.getByRole('button', { name: 'Download' }))

    expect(window.alert).toHaveBeenCalledWith('File not found')
    expect(clickedLink).toBeNull()
  })
})
