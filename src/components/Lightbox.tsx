import { useEffect, useRef } from 'react'
import type { Photo } from '../types'

type Props = {
  photos: Photo[]
  index: number
  /** Used in the photo's description, e.g. "The Alps, photo 2 of 9". */
  label: string
  onChange: (index: number) => void
  onClose: () => void
}

/** A horizontal drag shorter than this many pixels is not a swipe. */
const SWIPE_DISTANCE = 50

export default function Lightbox({ photos, index, label, onChange, onClose }: Props) {
  const photo = photos[index]
  const hasPrevious = index > 0
  const hasNext = index < photos.length - 1
  const touchStart = useRef<{ x: number; y: number } | null>(null)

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
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={description}
      onClick={onClose}
      onTouchStart={(event) => {
        const touch = event.touches[0]
        touchStart.current = { x: touch.clientX, y: touch.clientY }
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current
        touchStart.current = null
        if (!start) return
        const touch = event.changedTouches[0]
        const dx = touch.clientX - start.x
        const dy = touch.clientY - start.y
        if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) return
        if (dx < 0 && hasNext) onChange(index + 1)
        else if (dx > 0 && hasPrevious) onChange(index - 1)
      }}
    >
      <img
        key={photo.id}
        src={photo.full}
        alt={description}
        width={photo.width}
        height={photo.height}
        style={{ viewTransitionName: 'photo' }}
        onClick={(event) => event.stopPropagation()}
      />
      <p className="lightbox-count" aria-hidden="true">
        {index + 1} / {photos.length}
      </p>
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
        <Icon path="M15 5l-7 7 7 7" />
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
        <Icon path="M9 5l7 7-7 7" />
      </button>
      <button
        type="button"
        className="close"
        aria-label="Close"
        autoFocus
        onClick={(event) => {
          // Without this the click also reaches the backdrop and closes twice.
          event.stopPropagation()
          onClose()
        }}
      >
        <Icon path="M6 6l12 12M18 6L6 18" />
      </button>
    </div>
  )
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}
