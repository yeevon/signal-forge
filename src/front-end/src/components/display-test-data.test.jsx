import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DisplayData from './display-test-data'

const RUNS = [
  { id: 1, filename: 'run_1.csv', tester: 'Sam' },
  { id: 2, filename: 'run_2.csv', tester: 'Alex' },
]

function mockApi(response) {
  window.alert = jest.fn()
  globalThis.fetch = jest.fn().mockResolvedValue(response)
}

async function clickSearch(user) {
  await user.click(screen.getByRole('button', { name: 'Search' }))
}

describe('DisplayData', () => {
  test('searching with no filters shows every run the api returns', async () => {
    const user = userEvent.setup()
    mockApi({ ok: true, json: async () => RUNS })
    render(<DisplayData />)

    await clickSearch(user)

    expect(await screen.findByRole('cell', { name: 'run_1.csv' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'run_2.csv' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'id',
      'filename',
      'tester',
    ])
    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/api/get_data?')
  })

  test('sends every filter the user fills in', async () => {
    const user = userEvent.setup()
    mockApi({ ok: true, json: async () => [] })
    render(<DisplayData />)

    await user.type(screen.getByLabelText('File Name:'), 'run 1.csv')
    fireEvent.change(screen.getByLabelText('Run Date:'), { target: { value: '2026-12-27T15:30' } })
    await user.type(screen.getByLabelText('Test Stand:'), 'Stand A')
    await user.type(screen.getByLabelText('Test Type:'), 'hot fire')
    await user.type(screen.getByLabelText('Operator:'), 'Sam')
    await user.type(screen.getByLabelText('Component Tested:'), 'Engine 1')
    await clickSearch(user)

    const { searchParams } = new URL(fetch.mock.calls[0][0])
    expect(Object.fromEntries(searchParams)).toEqual({
      file_name: 'run 1.csv',
      run_date: '2026-12-27T15:30',
      test_stand: 'Stand A',
      test_type: 'hot fire',
      tester: 'Sam',
      component: 'Engine 1',
    })
  })

  test('shows no rows when nothing matches', async () => {
    const user = userEvent.setup()
    mockApi({ ok: true, json: async () => [] })
    render(<DisplayData />)

    await clickSearch(user)

    expect(screen.queryAllByRole('cell')).toHaveLength(0)
    expect(window.alert).not.toHaveBeenCalled()
  })

  test('shows the reason when the search fails', async () => {
    const user = userEvent.setup()
    jest.spyOn(console, 'error').mockImplementation(() => {})
    mockApi({ ok: false, json: async () => ({ detail: 'test error' }) })
    render(<DisplayData />)

    await clickSearch(user)

    expect(String(window.alert.mock.calls[0][0])).toContain('test error')
    console.error.mockRestore()
  })
})
