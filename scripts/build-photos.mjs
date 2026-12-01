// Reads photos/<gallery>/ and writes web-sized WebP copies to public/photos/
// plus src/generated/manifest.json. Originals are only ever read.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { assignIds, assignSlugs, buildManifest, isImage } from './lib/manifest.mjs'

const THUMB_WIDTH = 600
const FULL_LONG_EDGE = 2000
const QUALITY = 80

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = path.join(root, 'photos')
const outputDir = path.join(root, 'public', 'photos')
const manifestPath = path.join(root, 'src', 'generated', 'manifest.json')

async function listDir(dir) {
  try {
    return await readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function readMeta(dir) {
  const file = path.join(dir, 'gallery.json')
  let text
  try {
    text = await readFile(file, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return undefined
    throw error
  }
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`${path.relative(root, file)} is not valid JSON`)
  }
}

// sharp drops metadata (including GPS) unless asked to keep it;
// rotate() applies the camera's orientation first so photos stay upright.
async function writeCopies(source, base) {
  const full = await sharp(source)
    .rotate()
    .resize({ width: FULL_LONG_EDGE, height: FULL_LONG_EDGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(`${base}-full.webp`)
  await sharp(source)
    .rotate()
    .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(`${base}-thumb.webp`)
  return { width: full.width, height: full.height }
}

const dirs = (await listDir(sourceDir)).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
const slugs = new Map(assignSlugs(dirs).map(({ dir, slug }) => [dir, slug]))

await rm(outputDir, { recursive: true, force: true })

const galleries = []
let count = 0
for (const dir of dirs) {
  const galleryDir = path.join(sourceDir, dir)
  const names = (await listDir(galleryDir)).filter((entry) => entry.isFile() && isImage(entry.name)).map((entry) => entry.name)
  const files = []
  if (names.length > 0) await mkdir(path.join(outputDir, slugs.get(dir)), { recursive: true })
  for (const { name, id } of assignIds(names)) {
    const source = path.join(galleryDir, name)
    try {
      const size = await writeCopies(source, path.join(outputDir, slugs.get(dir), id))
      files.push({ name, ...size })
      count++
    } catch (error) {
      throw new Error(`Could not read ${path.relative(root, source)}: ${error.message}`)
    }
  }
  galleries.push({ dir, files, meta: await readMeta(galleryDir) })
}

const manifest = buildManifest(galleries)
await mkdir(path.dirname(manifestPath), { recursive: true })
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
console.log(`Photos: ${count} in ${manifest.galleries.length} ${manifest.galleries.length === 1 ? 'gallery' : 'galleries'}`)
