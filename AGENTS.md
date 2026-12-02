# AGENTS.md

## Project

- Plain static single-page website, no framework. Repo root is the web root: `index.html`, `styles.css`, `script.js`, `assets/`, `fonts/`. `script.js` is a classic (non-module) script loaded with `defer`.
- Content is in Russian (`<html lang="ru">`); keep user-visible strings, `alt`, `aria-label`, and Russian comments consistent. Section anchors in `index.html` (`#hero`, `#portfolio`, `#fillings`, …) are linked from the menu.
- Nothing is generated in-repo; committed `.webp` images and `.woff`/`.woff2` fonts are the source. No `package.json`, no lockfile, no `.gitignore`, no `.editorconfig`; line endings are LF.
- Do not put/create a `assets/` folder; the only `assets/` is the existing root `assets/` — no nested `assets/`, no second `assets/`, don't put `assets/` inside `_site/`, `.github/`, `fonts/`, or other directories.

## Agent rules

- Never read `assets/collection/` and never add its contents to context: do not list, open, glob, read, or embed any file under `assets/collection/` (including `assets/collection/preview/`). User instruction (Russian): «не заглядывай в папку assets/collection», «не добавляй ее себе в контекст».

## No toolchain — verification

- No build, lint, format, typecheck, or test commands exist, and CI runs no checks — only deploy. Do not invent `npm test`; nothing to install.
- Verify by opening `index.html` in a browser or serving the repo root with any static file server; exercise changed sections manually. Keep `script.js` syntactically valid.

## Deploy (`.github/workflows/deploy.yml`)

- GitHub Pages on push to `main` or manual `workflow_dispatch`. The entire build is `rsync -a --exclude='.git/' --exclude='.github/' --exclude='_site/' ./ _site/`; **no build step**, output artifact is `_site/` (created in CI, not checked in).
- **Every file not in those three excludes is published**, including new root files like `AGENTS.md`. Keep asset URLs relative (`./assets/...`, `fonts/...`); don't switch to root-absolute `/assets/...` (the site is served from a subpath on GitHub Pages).

## Keep in sync (silent breakage)

- `script.js` hard-wires markup IDs/classes; renaming breaks behavior with no error. Required IDs include `siteHeader`, `burger`, `menu`, `deguMain`, `openCollection`, `instaPage`, `instaGrid`, `closeInsta`, `instaMore`, `openFillings`, `fillingsPage`, `fillingsGrid`, `closeFillings`, `fillingsMore`, `lightbox`, `lightboxImg`, `lightboxCounter`, `lightboxWrap`, `lightboxClose`, `lightboxLoader`, `lbPrev`, `lbNext`. Required classes/attrs include `.marquee`, `.marquee-track`, `.degu__thumb[data-src]`, `.filling__head`, `.filling__body`, `.filling__icon`, `.info__head`, `.info__body`, `.info__icon`, `.filling`, `.info-item`, `.contact-card`, `.contact-card__toggle`, `.insta-page__item[data-index]`. Grep `getElementById`/`querySelector` before renaming.
- `script.js` `TOTAL_PHOTOS = 61` must equal contiguous `assets/collection/1.webp`…`61.webp` **and** `assets/collection/preview/preview-1.webp`…`preview-61.webp` (nothing in repo generates previews; add both full-size and `preview-N` when adding photos). `BATCH = 9`; lightbox index = `photos` array order; alt is `коллекция-N`.
- Fillings gallery («Фото начинок» button in `#degu`): `TOTAL_FILLING_PHOTOS = 13` must equal contiguous `assets/degu/collection/1.webp`…`13.webp` (same file is used as thumb and full size; no previews); alt is `начинка-N`. Both galleries are built by `createGallery()` and share `.insta-page*` markup and the same lightbox; Escape closes whichever overlay is open.
- Portfolio: three `.marquee` rows in `index.html` reference `assets/portfolio/portfolio-1.webp`…`portfolio-15.webp`; direction via `data-dir="left|right"`. JS clones each row once for a seamless loop. `GAP = 8` in `script.js` **must equal** `.marquee-track img { margin-right: 8px; }` in `styles.css`; 3 cards shown per row `(row.clientWidth - 3*GAP)/3`; one shared `requestAnimationFrame`, `SPEED = 27` px/s for all rows; re-layout on resize/`load`/`document.fonts.ready`.
- `--header-h` CSS var has a `140px` fallback but is overwritten at runtime by `syncHeaderHeight()`; used by `scroll-margin-top` and `.menu` padding. Don't hardcode header height. `.degu__thumb` uses `data-src`, main image `#deguMain`.
- Accordions: `.filling__head`/`.info__head` toggle `.open` on `.filling`/`.info-item` and set inline `max-height` from `scrollHeight` (CSS `max-height: 0` + transition); `.filling__icon`/`.info__icon` text `+`/`−`. `.contact-card.open` reveals `.contact-card__messengers`. Scroll lock = `body.no-scroll`. Keyboard order in `script.js`: lightbox → open gallery overlay (`instaPage` / `fillingsPage`) → menu.

## Fonts (`fonts/`, wired in `styles.css` `@font-face`)

- Only shipped families: `Comfortaa`, `Manrope`, `Disruptors Script` (plural; fallback `"Great Vibes"` is not shipped). Files include `Disruptor's Script.woff2` (space + apostrophe; CSS references `fonts/Disruptor%27s%20Script.woff2`; keep filename/apostrophe). Only weight 400 declared (bold synthesized); `font-display: swap`. Layout re-syncs on `document.fonts.ready`.
