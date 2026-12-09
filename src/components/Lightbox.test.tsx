import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { fixture } from '../test-fixtures'
import Lightbox from './Lightbox'

const photos = fixture.galleries[0].photos

function open(index: number) {
  const onChange = vi.fn()
  const onClose = vi.fn()
  render(<Lightbox photos={photos} index={index} label="The Alps" onChange={onChange} onClose={onClose} />)
  return { onChange, onClose }
}

test('shows the full-size copy of the current photo in a modal dialog', () => {
  open(1)
  const dialog = screen.getByRole('dialog')
  expect(dialog.getAttribute('aria-modal')).toBe('true')
  expect(screen.getByRole('img').getAttribute('src')).toBe('/photos/alps/y-full.webp')
})

test('the right arrow key moves to the next photo', () => {
  const { onChange } = open(0)
  fireEvent.keyDown(document, { key: 'ArrowRight' })
  expect(onChange).toHaveBeenCalledWith(1)
})

test('the left arrow key does nothing on the first photo', () => {
  const { onChange } = open(0)
  fireEvent.keyDown(document, { key: 'ArrowLeft' })
  expect(onChange).not.toHaveBeenCalled()
})

test('the right arrow key does nothing on the last photo', () => {
  const { onChange } = open(2)
  fireEvent.keyDown(document, { key: 'ArrowRight' })
  expect(onChange).not.toHaveBeenCalled()
})

test('the Previous and Next buttons move between photos', () => {
  const { onChange } = open(1)
  fireEvent.click(screen.getByRole('button', { name: 'Next photo' }))
  fireEvent.click(screen.getByRole('button', { name: 'Previous photo' }))
  expect(onChange.mock.calls).toEqual([[2], [0]])
})

test('Escape closes the viewer', () => {
  const { onClose } = open(1)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(onClose).toHaveBeenCalledTimes(1)
})

test('clicking the backdrop closes the viewer but clicking the photo does not', () => {
  const { onClose } = open(1)
  fireEvent.click(screen.getByRole('img'))
  expect(onClose).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('dialog'))
  expect(onClose).toHaveBeenCalledTimes(1)
})

test('page scrolling is locked while open and restored on close', () => {
  const { unmount } = render(<Lightbox photos={photos} index={0} label="The Alps" onChange={() => {}} onClose={() => {}} />)
  expect(document.body.style.overflow).toBe('hidden')
  unmount()
  expect(document.body.style.overflow).toBe('')
})

test('shows which photo you are on', () => {
  open(1)
  expect(screen.getByText('2 / 3')).toBeTruthy()
})

test('swiping left moves to the next photo and swiping right to the previous one', () => {
  const { onChange } = open(1)
  const dialog = screen.getByRole('dialog')
  fireEvent.touchStart(dialog, { touches: [{ clientX: 300, clientY: 200 }] })
  fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 180, clientY: 210 }] })
  fireEvent.touchStart(dialog, { touches: [{ clientX: 100, clientY: 200 }] })
  fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 240, clientY: 190 }] })
  expect(onChange.mock.calls).toEqual([[2], [0]])
})

test('a short or mostly vertical drag is not a swipe', () => {
  const { onChange } = open(1)
  const dialog = screen.getByRole('dialog')
  fireEvent.touchStart(dialog, { touches: [{ clientX: 300, clientY: 200 }] })
  fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 280, clientY: 200 }] })
  fireEvent.touchStart(dialog, { touches: [{ clientX: 300, clientY: 200 }] })
  fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 230, clientY: 400 }] })
  expect(onChange).not.toHaveBeenCalled()
})

test('the Close button closes the viewer exactly once', () => {
  const { onClose } = open(1)
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(onClose).toHaveBeenCalledTimes(1)
})
