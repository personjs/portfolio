# yunostove.com Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static React photography portfolio live at https://yunostove.com, where adding photos means dropping files in a folder and running `npm run deploy`.

**Architecture:** A client-only Vite + React SPA deployed to Cloudflare Workers Static Assets with SPA fallback and no Worker script. A Node build step turns `photos/<gallery>/` originals into WebP copies under `public/photos/` plus a typed manifest that the app imports.

**Tech Stack:** Vite, React, TypeScript, React Router (declarative mode), sharp, Vitest + Testing Library, Wrangler, `@cloudflare/vite-plugin`.

**Spec:** `docs/superpowers/specs/2026-11-30-portfolio-site-design.md`

## Global Constraints

- Project root: `~/Workspace/yunostove-portfolio` on `rm1prod`. It has a Wrangler config, so use Wrangler for dev/build/deploy; do not run `cf dev|build|deploy`.
- Worker name: `yunostove-portfolio`. Account: `25cd19f394d465bbbf005a32d6ed7a12`. Zone: `yunostove.com` (`72d280734283e9697debbeff22909e9d`).
- Never create, edit or delete the zone's MX or TXT records.
- Only WebP copies are published: thumb 600px wide, full 2000px on the long edge, quality 80, no metadata. Originals are never written to.
- `photos/*/` originals, `public/photos/` and `src/generated/` are gitignored. `photos/sample/` is tracked.
- Dark theme: background `#0b0b0c`, text `#e8e6e3`, muted `#8a8782`. No external fonts or third-party requests.
- Deploying needs a one-time `npx wrangler login` on `rm1prod`, which only the owner can complete in a browser.

## Review Focus

1. A gallery folder with no images: it is skipped, the build succeeds (Task 2).
2. Non-image files and upper-case extensions (`.JPG`, `.DS_Store`, `notes.txt`): images are included case-insensitively, the rest ignored (Task 2).
3. Folder and file names with spaces or capitals: slugs are lower-case, hyphenated and URL-safe (Task 2).
4. No galleries at all: the home page shows "No galleries yet." instead of crashing (Task 4).
5. An unknown URL such as `/g/nope` or a refresh on a deep link: the SPA loads and shows a "Not found" page with a link home (Tasks 4 and 6).

---

### Task 1: Scaffold the project on Workers

**Files:**
- Create: project via `npm create vite@latest -- yunostove-portfolio --template react-ts`
- Create: `wrangler.jsonc`
- Modify: `vite.config.ts`, `package.json`, `.gitignore`
- Test: `src/smoke.test.ts`

**Interfaces:**
- Produces: scripts `dev`, `build` (`npm run photos && tsc -b && vite build`), `preview`, `test` (`vitest run`), `photos` (`node scripts/build-photos.mjs`), `deploy` (`npm run build && wrangler deploy`).

- [ ] **Step 1:** Scaffold, then `npm i -D @cloudflare/vite-plugin wrangler vitest @testing-library/react @testing-library/user-event jsdom` and `npm i react-router sharp`.
- [ ] **Step 2:** Write `wrangler.jsonc`:

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "yunostove-portfolio",
  "compatibility_date": "2026-11-30",
  "assets": { "not_found_handling": "single-page-application" },
  "routes": [{ "pattern": "yunostove.com", "custom_domain": true }]
}
```

- [ ] **Step 3:** In `vite.config.ts`, add `cloudflare({ viteEnvironment: { name: "worker" } })` after `react()` and a `test` block with `environment: "jsdom"`.
- [ ] **Step 4:** Append to `.gitignore`: `.wrangler`, `.dev.vars*`, `public/photos/`, `src/generated/`, `photos/*/`, `!photos/sample/`.
- [ ] **Step 5:** Write `src/smoke.test.ts` asserting `1 + 1 === 2`; run `npm test`. Expected: 1 passed.
- [ ] **Step 6:** Copy the spec and this plan into `docs/superpowers/`; `git init && git add -A && git commit -m "chore: scaffold React site on Workers"`.

### Task 2: Photo pipeline

**Files:**
- Create: `scripts/lib/manifest.mjs`, `scripts/build-photos.mjs`, `src/types.ts`, `photos/sample/` (3 generated placeholder JPEGs: 2 landscape, 1 portrait)
- Test: `scripts/lib/manifest.test.mjs`

**Interfaces:**
- Produces, in `scripts/lib/manifest.mjs`:
  - `slugify(name: string): string`
  - `titleFromSlug(slug: string): string`
  - `isImage(filename: string): boolean` — true for `.jpg .jpeg .png .webp .tif .tiff`, case-insensitive
  - `buildManifest(galleries: {dir: string, files: {name: string, width: number, height: number}[], meta?: {title?: string, cover?: string}}[]): Manifest`
- Produces, in `src/types.ts`:

```ts
export type Photo = { id: string; thumb: string; full: string; width: number; height: number };
export type Gallery = { slug: string; title: string; cover: Photo; photos: Photo[] };
export type Manifest = { galleries: Gallery[] };
```

- Produces: `npm run photos` writes `public/photos/<slug>/<id>-thumb.webp`, `<id>-full.webp` and `src/generated/manifest.json` (a `Manifest`). `thumb`/`full` are absolute URL paths (`/photos/<slug>/<id>-thumb.webp`). `width`/`height` are those of the full copy.
- Optional `photos/<gallery>/gallery.json`: `{ "title"?: string, "cover"?: string }` where `cover` is a filename.

- [ ] **Step 1: Write the failing tests**

```js
test("slugify", () => {
  expect(slugify("Summer 2026 — Blue Ridge")).toBe("summer-2026-blue-ridge");
  expect(slugify("IMG_0042.JPG")).toBe("img-0042-jpg");
});
test("titleFromSlug", () => expect(titleFromSlug("blue-ridge")).toBe("Blue Ridge"));
test("isImage", () => {
  expect(isImage("a.JPG")).toBe(true);
  expect(isImage(".DS_Store")).toBe(false);
  expect(isImage("notes.txt")).toBe(false);
});
test("buildManifest skips empty galleries, sorts, picks cover", () => {
  const m = buildManifest([
    { dir: "Zoo", files: [{ name: "b.jpg", width: 2000, height: 1333 }, { name: "a.jpg", width: 1333, height: 2000 }] },
    { dir: "Empty", files: [] },
    { dir: "Alps", files: [{ name: "x.jpg", width: 2000, height: 1333 }, { name: "y.jpg", width: 2000, height: 1333 }], meta: { title: "The Alps", cover: "y.jpg" } },
  ]);
  expect(m.galleries.map(g => g.slug)).toEqual(["alps", "zoo"]);
  expect(m.galleries[0].title).toBe("The Alps");
  expect(m.galleries[0].cover.id).toBe("y");
  expect(m.galleries[1].photos.map(p => p.id)).toEqual(["a", "b"]);
  expect(m.galleries[1].cover.id).toBe("a");
  expect(m.galleries[1].photos[0].thumb).toBe("/photos/zoo/a-thumb.webp");
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `scripts/lib/manifest.mjs`. Photo `id` is the slugified filename without extension; galleries sort by slug, photos by id; a missing or unknown `cover` falls back to the first photo.
- [ ] **Step 4:** Implement `scripts/build-photos.mjs`: read `photos/*/`, filter with `isImage`, for each image `sharp(file).rotate()` then resize to the Global Constraints sizes (`withoutEnlargement: true`), write WebP, collect output dimensions, call `buildManifest`, write the manifest. Clear `public/photos/` first. If `photos/` is missing, write `{ "galleries": [] }`.
- [ ] **Step 5:** Generate `photos/sample/` with sharp (solid gradients, 3000x2000, 3000x2000, 2000x3000).
- [ ] **Step 6:** Run `npm test` (expected: PASS) and `npm run photos` (expected: 6 files in `public/photos/sample/`, manifest with 1 gallery of 3 photos; `exiftool`-free check: `sharp(out).metadata()` has no `exif`).
- [ ] **Step 7:** Commit `feat: photo pipeline`.

### Task 3: Site shell, theme and content

**Files:**
- Create: `src/content/site.ts`, `src/App.tsx`, `src/components/Layout.tsx`, `src/pages/About.tsx`, `src/pages/NotFound.tsx`, `src/styles.css`
- Modify: `src/main.tsx`, `index.html`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: `site` in `src/content/site.ts`: `{ name: string; tagline: string; about: string; email: string }`, placeholder values `"Your Name"`, `""`, `"About text goes here."`, `"hello@yunostove.com"` until the owner supplies them.
- Produces: `<App manifest={Manifest} />` with routes `/` (Home), `/g/:slug` (GalleryPage), `/about` (About), `*` (NotFound). `main.tsx` wraps it in `BrowserRouter` and passes the imported manifest.

- [ ] **Step 1:** Build a static HTML mockup of the home and gallery pages using the Global Constraints colors; show it to the owner; apply their changes to the constraints before continuing.
- [ ] **Step 2:** Write failing tests: rendering `/about` in a `MemoryRouter` shows `site.about` and a link with `href="mailto:" + site.email`; rendering `/nope` shows "Not found" and a link to `/`.
- [ ] **Step 3:** Run `npm test`. Expected: FAIL.
- [ ] **Step 4:** Implement the shell: header with `site.name` linking to `/` and an "About" link; `styles.css` with the theme; `<title>` set to `site.name`.
- [ ] **Step 5:** Run `npm test`. Expected: PASS. Commit `feat: site shell`.

### Task 4: Home and gallery pages

**Files:**
- Create: `src/pages/Home.tsx`, `src/pages/GalleryPage.tsx`, `src/components/PhotoGrid.tsx`
- Test: `src/pages/pages.test.tsx`

**Interfaces:**
- Consumes: `Manifest`, `Gallery`, `Photo` from `src/types.ts`.
- Produces: `<PhotoGrid photos={Photo[]} onSelect={(index: number) => void} />`; images use `loading="lazy"`, explicit `width`/`height`, and `alt` of the gallery title plus position.

- [ ] **Step 1:** Write failing tests with a two-gallery fixture manifest: Home shows both titles, each linking to `/g/<slug>`; Home with `{ galleries: [] }` shows "No galleries yet."; `/g/alps` shows one `img` per photo; `/g/nope` shows "Not found".
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the pages and grid (CSS grid, cover image per gallery on Home).
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Commit `feat: home and gallery pages`.

### Task 5: Full-screen viewer

**Files:**
- Create: `src/components/Lightbox.tsx`
- Modify: `src/pages/GalleryPage.tsx`
- Test: `src/components/Lightbox.test.tsx`

**Interfaces:**
- Produces: `<Lightbox photos={Photo[]} index={number} onChange={(index: number) => void} onClose={() => void} />`, rendered as `role="dialog"` with `aria-modal="true"`, showing `photos[index].full`.

- [ ] **Step 1:** Write failing tests: ArrowRight calls `onChange(index + 1)`; ArrowLeft at index 0 does not call `onChange`; ArrowRight at the last index does not call `onChange`; Escape and a click on the backdrop call `onClose`; a click on the image does not.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement; add visible previous/next/close buttons; lock body scroll while open and restore it on close.
- [ ] **Step 4:** Wire into `GalleryPage` via `PhotoGrid.onSelect`.
- [ ] **Step 5:** Run `npm test`. Expected: PASS. Run `npm run build && npm run preview`, open a gallery, confirm the viewer works with keyboard and mouse. Commit `feat: full-screen viewer`.

### Task 6: Deploy to yunostove.com

**Files:**
- Create: `README.md`

- [ ] **Step 1:** Owner runs `npx wrangler login` on `rm1prod` once. Verify: `npx wrangler whoami` lists account `25cd19f394d465bbbf005a32d6ed7a12`.
- [ ] **Step 2:** `npm run deploy`. Expected: Wrangler reports the upload and the `yunostove.com` custom domain.
- [ ] **Step 3:** Add the `www` redirect through the Cloudflare API: a proxied `AAAA www → 100::` record and a single redirect rule (`http.host eq "www.yunostove.com"` → 301 to `https://yunostove.com` with the path preserved). Re-list DNS and confirm the MX and TXT records are unchanged.
- [ ] **Step 4:** Verify: `curl -sI https://yunostove.com/` is 200 `text/html`; `curl -sI https://yunostove.com/g/nope` is 200 `text/html` (SPA fallback); `curl -sI https://www.yunostove.com/about` is 301 to `https://yunostove.com/about`; a `-full.webp` URL from the manifest is 200 `image/webp`.
- [ ] **Step 5:** Write `README.md`: how to add a gallery (make `photos/<name>/`, drop images in, optional `gallery.json`), how to preview (`npm run dev`), how to publish (`npm run deploy`), where to edit name/blurb/email (`src/content/site.ts`).
- [ ] **Step 6:** Commit `feat: deploy and docs`.
