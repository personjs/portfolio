# yunostove.com photography portfolio — design

Approved in conversation on 2026-11-30.

## Intent

A personal portfolio that shows the owner's photography at yunostove.com. The photos carry the site; everything else stays out of the way. Adding photos later must be easy for one person working on their own computer.

## Goals

- A public site at `https://yunostove.com`; `www.yunostove.com` redirects to it.
- Home page: a grid of galleries, each shown by its cover photo and title.
- Gallery page: a grid of that gallery's photos; selecting one opens a full-screen viewer with next/previous.
- About/Contact page: a short blurb and an email link.
- Minimal, dark look. A mockup is shown to the owner before the look is settled.
- Adding photos: drop files into a gallery folder, run one deploy command.
- Originals are never modified; the build makes web-sized copies.

## Non-goals

- No backend, logins, contact form, shop, comments or CMS.
- No photo storage outside the project (R2, Cloudflare Images). Moving to R2 later should stay possible.

## Anti-goals

- Visitors downloading full-resolution originals: only web-sized copies are published.
- Publishing location data: copies carry no EXIF metadata.
- A deploy that touches the domain's existing email records (MX, SPF, DKIM, DMARC).

## Constraints

- Domain `yunostove.com` is an active zone on the Free plan in the owner's Cloudflare account. It has email-routing records only; no site, Worker or Pages project exists.
- Code lives on the owner's Linux computer `rm1prod` at `~/Workspace/yunostove-portfolio`.
- Framework: React (owner's choice).

## Approaches

| Approach | Trade-off | Outcome |
| --- | --- | --- |
| A. Photos in the project, static React site on Workers Static Assets | Simplest and free; clumsy with thousands of photos | **Picked by the owner** |
| B. Photos in R2, site reads a manifest | No redeploy to add photos; more setup | Not picked; possible later |
| C. Cloudflare Images | Automatic resizing; paid | Not picked |

## How (builder's calls, not owner decisions)

- Vite + React + TypeScript, client-only SPA, React Router in declarative mode.
- Cloudflare Workers Static Assets with SPA fallback, set up per Cloudflare's React + Vite guide (Wrangler config, `@cloudflare/vite-plugin`). No Worker script.
- Photo pipeline: a Node script using `sharp` reads `photos/<gallery>/`, writes WebP copies and a manifest the site imports.
- Original photos are kept out of git; generated copies are kept out of git too.
- Site text (name, blurb, email) lives in one content file. Placeholders until the owner supplies them.

## Left to the builder

Component structure, CSS approach, grid details, viewer transitions, test layout.

## Change, 2026-11-30

The owner moved the site to `https://portfolio.yunostove.com`. The apex domain and `www` are not used, so there is no `www` redirect.
