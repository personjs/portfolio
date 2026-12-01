import type { Manifest, Photo } from './types'

const photo = (slug: string, id: string): Photo => ({
  id,
  thumb: `/photos/${slug}/${id}-thumb.webp`,
  full: `/photos/${slug}/${id}-full.webp`,
  width: 2000,
  height: 1333,
})

const alps = [photo('alps', 'x'), photo('alps', 'y'), photo('alps', 'z')]
const zoo = [photo('zoo', 'a')]

export const fixture: Manifest = {
  galleries: [
    { slug: 'alps', title: 'The Alps', cover: alps[1], photos: alps },
    { slug: 'zoo', title: 'Zoo', cover: zoo[0], photos: zoo },
  ],
}

export const empty: Manifest = { galleries: [] }
