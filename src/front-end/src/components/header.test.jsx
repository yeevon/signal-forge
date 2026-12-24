import { render, screen } from '@testing-library/react'
import Header from './header'

describe('Header', () => {
  test('shows the app name as the main heading', () => {
    render(<Header />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Signal Forge')
  })

  test('puts the heading inside a header element', () => {
    render(<Header />)

    // "banner" is the role browsers give a page-level <header>.
    expect(screen.getByRole('banner')).toContainElement(screen.getByRole('heading'))
  })
})
