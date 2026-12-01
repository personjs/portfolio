import { useState } from 'react'
import { useParams } from 'react-router'
import Lightbox from '../components/Lightbox'
import PhotoGrid from '../components/PhotoGrid'
import { site } from '../content/site'
import type { Manifest } from '../types'
import NotFound from './NotFound'

export default function GalleryPage({ manifest }: { manifest: Manifest }) {
  const { slug } = useParams()
  const [open, setOpen] = useState<number | null>(null)
  const gallery = manifest.galleries.find((candidate) => candidate.slug === slug)
  if (!gallery) return <NotFound />

  return (
    <>
      <title>{`${gallery.title} · ${site.name}`}</title>
      <h1>{gallery.title}</h1>
      <PhotoGrid photos={gallery.photos} label={gallery.title} onSelect={setOpen} />
      {open !== null && (
        <Lightbox
          photos={gallery.photos}
          index={open}
          label={gallery.title}
          onChange={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
