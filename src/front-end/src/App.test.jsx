import { render, screen, within } from '@testing-library/react'
import App from './App'

describe('App', () => {
  test('shows the header, and the file upload in the main area', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Signal Forge' })).toBeInTheDocument()

    const main = screen.getByRole('main')
    expect(within(main).getByLabelText('Select test file:')).toBeInTheDocument()
  })
})
