import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from './App'
import { site } from './content/site'
import { fixture } from './test-fixtures'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App manifest={fixture} />
    </MemoryRouter>,
  )
}

test('the site name links back to the apps page', () => {
  renderAt('/about')
  expect(screen.getByRole('link', { name: site.name }).getAttribute('href')).toBe('https://apps.yunostove.com/')
})

test('every page links to the galleries and to About', () => {
  renderAt('/about')
  expect(screen.getByRole('link', { name: 'Galleries' }).getAttribute('href')).toBe('/')
  expect(screen.getByRole('link', { name: 'About' }).getAttribute('href')).toBe('/about')
})

test('the About page shows the blurb and an email link', () => {
  renderAt('/about')
  expect(screen.getByText(site.about)).toBeTruthy()
  expect(screen.getByRole('link', { name: site.email }).getAttribute('href')).toBe(`mailto:${site.email}`)
})

test('an unknown address shows Not found with a link home', () => {
  renderAt('/nope')
  expect(screen.getByRole('heading', { name: 'Not found' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Back to the galleries' }).getAttribute('href')).toBe('/')
})
