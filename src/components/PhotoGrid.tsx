import type { Photo } from '../types'

type Props = {
  photos: Photo[]
  /** Used in each image's description, e.g. "The Alps, photo 2 of 9". */
  label: string
  onSelect: (index: number) => void
}

export default function PhotoGrid({ photos, label, onSelect }: Props) {
  return (
    <ul className="photo-grid">
      {photos.map((photo, index) => (
        <li key={photo.id}>
          <button type="button" onClick={() => onSelect(index)}>
            <img
              src={photo.thumb}
              alt={`${label}, photo ${index + 1} of ${photos.length}`}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
            />
          </button>
        </li>
      ))}
    </ul>
  )
}
