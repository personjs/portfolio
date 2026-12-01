import { Link } from 'react-router'
import { site } from '../content/site'
import type { Manifest } from '../types'

export default function Home({ manifest }: { manifest: Manifest }) {
  if (manifest.galleries.length === 0) {
    return <p className="empty">No galleries yet.</p>
  }
  return (
    <>
      <title>{site.name}</title>
      <ul className="gallery-list">
        {manifest.galleries.map((gallery) => (
          <li key={gallery.slug}>
            <Link to={`/g/${gallery.slug}`} className="gallery-card">
              <img src={gallery.cover.thumb} alt="" loading="lazy" decoding="async" />
              <span>{gallery.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
