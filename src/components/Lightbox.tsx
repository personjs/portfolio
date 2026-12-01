import { useEffect } from 'react'
import type { Photo } from '../types'

type Props = {
  photos: Photo[]
  index: number
  /** Used in the photo's description, e.g. "The Alps, photo 2 of 9". */
  label: string
  onChange: (index: number) => void
  onClose: () => void
}

export default function Lightbox({ photos, index, label, onChange, onClose }: Props) {
  const photo = photos[index]
  const hasPrevious = index > 0
  const hasNext = index < photos.length - 1

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowRight' && hasNext) onChange(index + 1)
      else if (event.key === 'ArrowLeft' && hasPrevious) onChange(index - 1)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [index, hasNext, hasPrevious, onChange, onClose])

  // Keep the page behind from scrolling while the viewer is open.
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const description = `${label}, photo ${index + 1} of ${photos.length}`

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={description} onClick={onClose}>
      <img
        key={photo.id}
        src={photo.full}
        alt={description}
        width={photo.width}
        height={photo.height}
        onClick={(event) => event.stopPropagation()}
      />
      <button
        type="button"
        className="prev"
        aria-label="Previous photo"
        disabled={!hasPrevious}
        onClick={(event) => {
          event.stopPropagation()
          onChange(index - 1)
        }}
      >
        ‹
      </button>
      <button
        type="button"
        className="next"
        aria-label="Next photo"
        disabled={!hasNext}
        onClick={(event) => {
          event.stopPropagation()
          onChange(index + 1)
        }}
      >
        ›
      </button>
      <button type="button" className="close" aria-label="Close" autoFocus onClick={onClose}>
        ×
      </button>
    </div>
  )
}
