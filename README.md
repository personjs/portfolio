# yunostove.com

Photography portfolio. A React site served from Cloudflare Workers at https://portfolio.yunostove.com.

## Add photos

1. Make a folder in `photos/` for the gallery, for example `photos/Blue Ridge 2026/`. The folder name becomes the gallery title.
2. Drop your images in (`.jpg`, `.jpeg`, `.png`, `.webp`, `.tif`, `.tiff`).
3. Optional: add `gallery.json` to the folder to set the title or cover:

   ```json
   { "title": "Blue Ridge, 2026", "cover": "IMG_0042.jpg" }
   ```

4. Run `npm run deploy`.

Your originals are never changed and never published. The build writes web-sized copies (2000px on the long edge, plus 600px thumbnails) with camera and location data removed.

Originals are kept out of git (only `photos/sample/` is tracked), so this folder is not a backup of them. Delete `photos/sample/` once you have your own galleries.

## Change the name, blurb or email

Edit `src/content/site.ts`, and the `<title>` in `index.html`, then run `npm run deploy`.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (first time only) |
| `npm run dev` | Preview locally while editing |
| `npm test` | Run the tests |
| `npm run deploy` | Build and publish to portfolio.yunostove.com |

Publishing needs a one-time sign-in: `npx wrangler login`.

## How it fits together

- `photos/<gallery>/`: your originals.
- `scripts/build-photos.mjs`: makes the web copies in `public/photos/` and writes `src/generated/manifest.json`.
- `src/`: the site. Pages are in `src/pages/`, the full-screen viewer is `src/components/Lightbox.tsx`.
- `worker/`: a small Worker that adds the security policy to each page.
- `wrangler.jsonc`: Cloudflare settings, including the `portfolio.yunostove.com` domain.
- `docs/superpowers/`: the design and the build plan.
