// Pure helpers for turning photo folders into the site's manifest.
// No file access here, so everything is easy to test.

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'])

/** Lower-case, hyphenated, URL-safe version of a folder or file name. */
export function slugify(name) {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function titleFromSlug(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

function extension(filename) {
  const dot = filename.lastIndexOf('.')
  return dot <= 0 ? '' : filename.slice(dot).toLowerCase()
}

export function isImage(filename) {
  return IMAGE_EXTENSIONS.has(extension(filename))
}

function stem(filename) {
  const dot = filename.lastIndexOf('.')
  return dot <= 0 ? filename : filename.slice(0, dot)
}

/**
 * Give every file name a unique, URL-safe id, in a stable order.
 * The build script uses the same ids for the files it writes.
 */
export function assignIds(names) {
  const used = new Set()
  return [...names].sort().map((name) => {
    const base = slugify(stem(name)) || 'photo'
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    return { name, id }
  })
}

/** Same idea for gallery folders: unique slugs in a stable order. */
export function assignSlugs(dirs) {
  return assignIds(dirs.map((dir) => `${dir}.`)).map(({ name, id }) => ({ dir: name.slice(0, -1), slug: id }))
}

export function buildManifest(galleries) {
  const slugs = new Map(assignSlugs(galleries.map((g) => g.dir)).map(({ dir, slug }) => [dir, slug]))
  const result = []
  for (const gallery of galleries) {
    if (gallery.files.length === 0) continue
    const slug = slugs.get(gallery.dir)
    const sizes = new Map(gallery.files.map((file) => [file.name, file]))
    const ids = assignIds(gallery.files.map((file) => file.name))
    const photos = ids
      .map(({ name, id }) => ({
        id,
        thumb: `/photos/${slug}/${id}-thumb.webp`,
        full: `/photos/${slug}/${id}-full.webp`,
        width: sizes.get(name).width,
        height: sizes.get(name).height,
      }))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    const coverId = ids.find(({ name }) => name === gallery.meta?.cover)?.id
    result.push({
      slug,
      title: gallery.meta?.title?.trim() || titleFromSlug(slug),
      cover: photos.find((photo) => photo.id === coverId) ?? photos[0],
      photos,
    })
  }
  result.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
  return { galleries: result }
}
