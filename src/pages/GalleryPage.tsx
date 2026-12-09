import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useParams } from 'react-router'
import Lightbox from '../components/Lightbox'
import PhotoGrid from '../components/PhotoGrid'
import { site } from '../content/site'
import type { Manifest } from '../types'
import NotFound from './NotFound'

/** Animate a change with the browser's view transitions where they exist and motion is welcome. */
function withTransition(update: () => void) {
  const canAnimate =
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!canAnimate) {
    update()
    return
  }
  // If another transition starts before this one finishes (say, closing right after
  // opening), the browser skips this one and rejects `ready`. The change itself has
  // still been applied, so there is nothing to recover from.
  document.startViewTransition(() => flushSync(update)).ready.catch(() => {})
}

export default function GalleryPage({ manifest }: { manifest: Manifest }) {
  const { slug } = useParams()
  // `open` is the photo shown in the viewer; `anchor` is the thumbnail it grows from and shrinks back to.
  const [open, setOpen] = useState<number | null>(null)
  const [anchor, setAnchor] = useState<number | null>(null)
  const gallery = manifest.galleries.find((candidate) => candidate.slug === slug)
  if (!gallery) return <NotFound />

  const count = gallery.photos.length

  return (
    <>
      <title>{`${gallery.title} | ${site.name}`}</title>
      <header className="gallery-header">
        <Link to="/" className="back">
          All galleries
        </Link>
        <h1>{gallery.title}</h1>
        <p className="gallery-count">{count === 1 ? '1 photo' : `${count} photos`}</p>
      </header>
      <PhotoGrid
        photos={gallery.photos}
        label={gallery.title}
        activeIndex={open === null ? anchor : null}
        onSelect={(index) => {
          flushSync(() => setAnchor(index))
          withTransition(() => setOpen(index))
        }}
      />
      {open !== null && (
        <Lightbox
          photos={gallery.photos}
          index={open}
          label={gallery.title}
          onChange={(index) => {
            setOpen(index)
            setAnchor(index)
          }}
          onClose={() => withTransition(() => setOpen(null))}
        />
      )}
    </>
  )
}
