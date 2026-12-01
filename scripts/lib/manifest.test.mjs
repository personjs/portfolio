import { expect, test } from 'vitest'
import { buildManifest, isImage, slugify, titleFromSlug } from './manifest.mjs'

test('slugify makes lower-case, hyphenated, URL-safe names', () => {
  expect(slugify('Summer 2026 — Blue Ridge')).toBe('summer-2026-blue-ridge')
  expect(slugify('IMG_0042.JPG')).toBe('img-0042-jpg')
})

test('titleFromSlug capitalises each word', () => {
  expect(titleFromSlug('blue-ridge')).toBe('Blue Ridge')
})

test('isImage accepts image extensions in any case and rejects other files', () => {
  expect(isImage('a.JPG')).toBe(true)
  expect(isImage('b.jpeg')).toBe(true)
  expect(isImage('.DS_Store')).toBe(false)
  expect(isImage('notes.txt')).toBe(false)
  expect(isImage('gallery.json')).toBe(false)
})

test('buildManifest skips empty galleries, sorts, and picks the cover', () => {
  const m = buildManifest([
    { dir: 'Zoo', files: [{ name: 'b.jpg', width: 2000, height: 1333 }, { name: 'a.jpg', width: 1333, height: 2000 }] },
    { dir: 'Empty', files: [] },
    { dir: 'Alps', files: [{ name: 'x.jpg', width: 2000, height: 1333 }, { name: 'y.jpg', width: 2000, height: 1333 }], meta: { title: 'The Alps', cover: 'y.jpg' } },
  ])
  expect(m.galleries.map((g) => g.slug)).toEqual(['alps', 'zoo'])
  expect(m.galleries[0].title).toBe('The Alps')
  expect(m.galleries[0].cover.id).toBe('y')
  expect(m.galleries[1].title).toBe('Zoo')
  expect(m.galleries[1].photos.map((p) => p.id)).toEqual(['a', 'b'])
  expect(m.galleries[1].cover.id).toBe('a')
  expect(m.galleries[1].photos[0]).toEqual({ id: 'a', thumb: '/photos/zoo/a-thumb.webp', full: '/photos/zoo/a-full.webp', width: 1333, height: 2000 })
})

test('buildManifest falls back to the first photo when the cover is unknown', () => {
  const m = buildManifest([{ dir: 'Alps', files: [{ name: 'x.jpg', width: 10, height: 10 }], meta: { cover: 'gone.jpg' } }])
  expect(m.galleries[0].cover.id).toBe('x')
})

test('buildManifest keeps two files apart when their names slugify the same', () => {
  const m = buildManifest([{ dir: 'A', files: [{ name: 'My Photo.jpg', width: 1, height: 1 }, { name: 'my-photo.png', width: 1, height: 1 }] }])
  const ids = m.galleries[0].photos.map((p) => p.id)
  expect(new Set(ids).size).toBe(2)
})
