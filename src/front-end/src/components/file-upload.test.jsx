import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FileUpload from './file-upload'

function csvFile(name) {
  return new File(['time,temp\n0,21.5\n'], name, { type: 'text/csv' })
}

describe('FileUpload rendered HTML', () => {
  test('shows a file input connected to its label', () => {
    render(<FileUpload />)

    const input = screen.getByLabelText('Select test file:')
    expect(input).toHaveAttribute('type', 'file')
    expect(input).toHaveAttribute('name', 'uploaded_file')
  })

  test('shows an Upload button that submits the form', () => {
    render(<FileUpload />)

    expect(screen.getByRole('button', { name: 'Upload' })).toHaveAttribute('type', 'submit')
  })

  test('sends the seledcted file to the api', async () => {
    const user = userEvent.setup()
    window.alert = jest.fn()
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ detail: 'test error'}),
    })
    render(<FileUpload />)
    const file = csvFile('run_1.csv')

    await user.upload(screen.getByLabelText('Select test file:'), file)
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('http://localhost:8000/api/upload_file')
    expect(options.method).toBe('Post')
    expect(options.body.get('item').name).toBe('run_1.csv')
    expect(window.alert).toHaveBeenCalled()
  })
})

describe('FileUpload user interaction', () => {
  test('starts with no file selected', () => {
    render(<FileUpload />)

    expect(screen.getByLabelText('Select test file:').files).toHaveLength(0)
  })

  test('holds the file the user selects', async () => {
    const user = userEvent.setup()
    render(<FileUpload />)
    const input = screen.getByLabelText('Select test file:')
    const file = csvFile('run_1.csv')

    await user.upload(input, file)

    expect(input.files).toHaveLength(1)
    expect(input.files[0]).toBe(file)
  })

  test('replaces the first file when the user selects another', async () => {
    const user = userEvent.setup()
    render(<FileUpload />)
    const input = screen.getByLabelText('Select test file:')

    await user.upload(input, csvFile('run_1.csv'))
    await user.upload(input, csvFile('run_2.csv'))

    expect(input.files).toHaveLength(1)
    expect(input.files[0].name).toBe('run_2.csv')
  })
})
