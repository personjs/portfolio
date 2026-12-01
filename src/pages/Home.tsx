import { Link } from 'react-router'
import { site } from '../content/site'
import type { Manifest } from '../types'

function photoCount(count: number) {
  return count === 1 ? '1 photo' : `${count} photos`
}

export default function Home({ manifest }: { manifest: Manifest }) {
  if (manifest.galleries.length === 0) {
    return <p className="empty">No galleries yet.</p>
  }
  return (
    <>
      <title>{site.name}</title>
      <ul className="gallery-list">
        {manifest.galleries.map((gallery, index) => (
          <li key={gallery.slug}>
            <Link to={`/g/${gallery.slug}`} className="gallery-card">
              {/* The first cover is the first thing on the page, so it loads eagerly at full size. */}
              <img
                src={index === 0 ? gallery.cover.full : gallery.cover.thumb}
                alt=""
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
              <span className="gallery-card-text">
                <span className="gallery-card-title">{gallery.title}</span>
                <span className="gallery-card-count">{photoCount(gallery.photos.length)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
