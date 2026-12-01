import type { CSSProperties } from 'react'
import type { Photo } from '../types'

type Props = {
  photos: Photo[]
  /** Used in each image's description, e.g. "The Alps, photo 2 of 9". */
  label: string
  /** The photo that the full-screen viewer opens from and closes back to. */
  activeIndex?: number | null
  onSelect: (index: number) => void
}

export default function PhotoGrid({ photos, label, activeIndex = null, onSelect }: Props) {
  return (
    <ul className="photo-grid">
      {photos.map((photo, index) => (
        // --ratio lets CSS size each row before the images have loaded.
        <li key={photo.id} style={{ '--ratio': photo.width / photo.height } as CSSProperties}>
          <button type="button" onClick={() => onSelect(index)}>
            <img
              src={photo.thumb}
              alt={`${label}, photo ${index + 1} of ${photos.length}`}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              style={index === activeIndex ? { viewTransitionName: 'photo' } : undefined}
            />
          </button>
        </li>
      ))}
    </ul>
  )
}
