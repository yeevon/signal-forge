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

  test('form is set up to send files', () => {
    const { container } = render(<FileUpload />)

    // A <form> with no accessible name has no role, so find it by tag.
    const form = container.querySelector('form')
    expect(form).toHaveAttribute('method', 'post')
    expect(form).toHaveAttribute('enctype', 'multipart/form-data')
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
