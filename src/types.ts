export type Photo = { id: string; thumb: string; full: string; width: number; height: number }
export type Gallery = { slug: string; title: string; cover: Photo; photos: Photo[] }
export type Manifest = { galleries: Gallery[] }
