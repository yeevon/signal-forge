import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FileUpload from './file-upload'

function csvFile(name) {
  return new File(['time,temp\n0,21.5\n'], name, { type: 'text/csv' })
}

const DATE_LABEL = 'Enter Time and Date Test was Executed:'

async function fillRequiredFields(user) {
  fireEvent.change(screen.getByLabelText(DATE_LABEL), { target: { value: '2026-12-27T15:30' } })
  await user.type(screen.getByPlaceholderText('Enter Test Stand...'), 'Stand A')
  await user.type(screen.getByPlaceholderText('Enter Test Type...'), 'hot fire')
  await user.type(screen.getByPlaceholderText('Enter Operator Name...'), 'Sam')
}

// Answers with an error so the component doesn't reload the page, which jsdom can't do.
function mockApi() {
  window.alert = jest.fn()
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: false,
    json: async () => ({ detail: 'test error' }),
  })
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

  test('sends the selected file and run details to the api', async () => {
    const user = userEvent.setup()
    mockApi()
    render(<FileUpload />)

    await fillRequiredFields(user)
    await user.type(
      screen.getByPlaceholderText('Enter name of the component tested...'),
      'Engine 1',
    )
    await user.type(screen.getByPlaceholderText('Enter testing notes...'), 'Nominal run')
    await user.upload(screen.getByLabelText('Select test file:'), csvFile('run_1.csv'))
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('http://localhost:8000/api/upload_file')
    expect(options.method).toBe('Post')
    expect(options.body.get('item').name).toBe('run_1.csv')
    expect(options.body.get('run_date')).toBe(new Date('2026-12-27T15:30').toISOString())
    expect(options.body.get('test_stand')).toBe('Stand A')
    expect(options.body.get('test_type')).toBe('hot fire')
    expect(options.body.get('tester')).toBe('Sam')
    expect(options.body.get('component_tested')).toBe('Engine 1')
    expect(options.body.get('notes')).toBe('Nominal run')
    expect(window.alert).toHaveBeenCalled()
  })

  test('sends optional fields left empty as empty text, not "null"', async () => {
    const user = userEvent.setup()
    mockApi()
    render(<FileUpload />)

    await fillRequiredFields(user)
    await user.upload(screen.getByLabelText('Select test file:'), csvFile('run_1.csv'))
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    const [, options] = fetch.mock.calls[0]
    expect(options.body.get('component_tested')).toBe('')
    expect(options.body.get('notes')).toBe('')
  })

  test.each([
    ['date', () => screen.getByLabelText(DATE_LABEL)],
    ['test stand', () => screen.getByPlaceholderText('Enter Test Stand...')],
    ['test type', () => screen.getByPlaceholderText('Enter Test Type...')],
    ['operator', () => screen.getByPlaceholderText('Enter Operator Name...')],
  ])('does not send anything when %s is missing', async (_name, getField) => {
    const user = userEvent.setup()
    mockApi()
    render(<FileUpload />)

    await fillRequiredFields(user)
    fireEvent.change(getField(), { target: { value: '' } })
    await user.upload(screen.getByLabelText('Select test file:'), csvFile('run_1.csv'))
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    expect(getField()).toBeInvalid()
    expect(fetch).not.toHaveBeenCalled()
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
