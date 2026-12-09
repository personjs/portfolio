import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from '../App'
import { empty, fixture } from '../test-fixtures'
import type { Manifest } from '../types'

function renderAt(path: string, manifest: Manifest = fixture) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App manifest={manifest} />
    </MemoryRouter>,
  )
}

test('the home page links to every gallery and shows its cover', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: /^The Alps/ }).getAttribute('href')).toBe('/g/alps')
  expect(screen.getByRole('link', { name: /^Zoo/ }).getAttribute('href')).toBe('/g/zoo')
  // Covers are decorative (the link text is the title), so they have no img role.
  const covers = [...document.querySelectorAll('.gallery-card img')].map((img) => img.getAttribute('src'))
  // The first cover is shown large, so it uses the full-size copy.
  expect(covers).toEqual(['/photos/alps/y-full.webp', '/photos/zoo/a-thumb.webp'])
})

test('the home page says so when there are no galleries', () => {
  renderAt('/', empty)
  expect(screen.getByText('No galleries yet.')).toBeTruthy()
})

test('a gallery page shows its title and one thumbnail per photo', () => {
  renderAt('/g/alps')
  expect(screen.getByRole('heading', { name: 'The Alps' })).toBeTruthy()
  const images = screen.getAllByRole('img')
  expect(images.map((img) => img.getAttribute('src'))).toEqual([
    '/photos/alps/x-thumb.webp',
    '/photos/alps/y-thumb.webp',
    '/photos/alps/z-thumb.webp',
  ])
  expect(images[0].getAttribute('alt')).toBe('The Alps, photo 1 of 3')
  expect(images[0].getAttribute('loading')).toBe('lazy')
  expect(images[0].getAttribute('width')).toBe('2000')
  expect(images[0].getAttribute('height')).toBe('1333')
})

test('an unknown gallery shows Not found', () => {
  renderAt('/g/nope')
  expect(screen.getByRole('heading', { name: 'Not found' })).toBeTruthy()
})

test('selecting a thumbnail opens the viewer on that photo, and Close returns to the grid', () => {
  renderAt('/g/alps')
  fireEvent.click(screen.getByRole('button', { name: 'The Alps, photo 2 of 3' }))
  expect(screen.getByRole('dialog').querySelector('img')?.getAttribute('src')).toBe('/photos/alps/y-full.webp')
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('the home page says how many photos each gallery has', () => {
  renderAt('/')
  expect(screen.getByText('3 photos')).toBeTruthy()
  expect(screen.getByText('1 photo')).toBeTruthy()
})

test('each thumbnail carries its aspect ratio so rows can be laid out before images load', () => {
  renderAt('/g/alps')
  const item = document.querySelector('.photo-grid li') as HTMLElement
  expect(item.style.getPropertyValue('--ratio')).toBe(String(2000 / 1333))
})

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition')
  Reflect.deleteProperty(window, 'matchMedia')
})

test('an interrupted open or close animation is handled instead of raising an error', () => {
  // The browser rejects `ready` when a newer transition replaces one still running.
  const ready = { catch: vi.fn() }
  Object.assign(document, {
    startViewTransition: (update: () => void) => {
      update()
      return { ready }
    },
  })
  Object.assign(window, { matchMedia: () => ({ matches: false }) })

  renderAt('/g/alps')
  fireEvent.click(screen.getByRole('button', { name: 'The Alps, photo 2 of 3' }))
  expect(screen.getByRole('dialog')).toBeTruthy()
  expect(ready.catch).toHaveBeenCalledTimes(1)
})
