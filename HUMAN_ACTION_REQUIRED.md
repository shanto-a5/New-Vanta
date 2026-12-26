# VANTA — HUMAN ACTION REQUIRED

Assets and decisions that cannot be produced in code and still need a human.
Everything else on the site is now wired to the finished production asset library
(`data/VANTA_PRODUCTION_ASSETS/`, read-only master).

**Last updated:** 2026-12-25 (production asset library integration)

---

## 1. Still placeholder / missing assets

| # | Required asset | Purpose | Recommended format | Recommended dimensions | Current placeholder | Required human action |
|---|---|---|---|---|---|---|
| 1 | **Walking-model runway video** (11 loops, one per look, ideally matching the 11 model images) | Continuous runway walk in the hero stage; `modelVideo` is `""` for all looks | WebM (VP9, alpha) + MP4 (H.264) fallback; seamless loop, 3–6 s | 1080×1620 (2:3) or 1664×2496, ≤ 3–4 MB per loop | Static model WebP (`vanta-look-NN-desktop.webp` / `-mobile.webp`) with GSAP fade/rise transition between looks | Produce / supply the walking-model loops; add them to the library and extend `scripts/build-vanta-catalog.mjs` + `Model.tsx` to play them (keep the static image as poster / reduced-motion fallback) |
| 2 | **Fabric macro photography** (front + reverse per swatch, at least 3) | "Tactile materials" flip swatches in the editorial story | JPEG or WebP, sRGB, evenly lit macro | 1200×1200 (1:1) minimum | Three dashed placeholder tiles labelled "Fabric macro 01–03 — Front / reverse photography pending" (`components/editorial/FabricFlip.tsx`, no image requests) | Shoot / supply the fabric macros, place them under `public/assets/fabric/`, and pass `frontImage` / `reverseImage` to `<FabricFlip />` in `components/editorial/BrandStory.tsx` |
| 3 | **VANTA brand logo / wordmark** (SVG, light + dark) | Header, footer, favicon, social card | SVG (outlined text) + 512×512 PNG app icon | SVG viewBox ≥ 200×40; icon 512×512 | Text wordmark "VANTA" set in Syne in `components/navigation/Nav.tsx`; default Next.js `app/favicon.ico` | Supply the logo files; replace the text wordmark and favicon |
| 4 | **Editorial campaign photograph** | Lead image of the brand-story section | JPEG / WebP, editorial 4:5 | 1600×2000 | Dashed placeholder block "Editorial image — awaiting VANTA editorial photography" in `components/editorial/BrandStory.tsx` | Shoot / supply the editorial image and render it in place of the placeholder |

> The production asset library contains **no** fabric macro photos, **no** brand logo and **no**
> walking-model video. Do not substitute the Pinterest reference photos
> (`data/one.jpg` … `data/twelve.jpg`) — they are internal styling references only and are
> deliberately not served.

---

## 2. Deliberately not shown (no verified data in the library)

These were present in the old mock data and have been **removed** rather than invented:

- Fabric composition / GSM claims, sustainability claims, tags, "featured" flags.
- Stock status, inventory counts, low-stock urgency ("listing active on 24 Dec 2026" is the only
  availability fact recorded, so the UI shows none).
- Discounts / compare-at prices — only the retailer's `report_price` string is shown, with the
  check date ("checked 24 Dec 2026").
- Checkout / payment — the bag totals the retailers' listed prices and links out to each retailer;
  VANTA does not process payments.
- Product detail pages — not built in this pass; every product links out to its retailer listing.
- Sizes — only 4 products expose sizes in the retailer listings (Zair sweatshirt M/L/XL, OneUmmah
  raglan L/XL/XXL, Bata SURGE 5–10, North Star Run 76 6–10). Every other product shows
  "Select size on the retailer's page".

---

## 3. Operational notes for maintainers

- **Master library is read-only:** never edit, move, rename, re-compress or delete anything under
  `data/VANTA_PRODUCTION_ASSETS/`. It is git-ignored (~311 MB).
- **Regenerate catalog** after any library change:
  `node scripts/build-vanta-catalog.mjs` → `data/vanta/catalog.generated.json`
- **Re-sync browser assets** after any library change:
  `node scripts/sync-vanta-assets.mjs` → `public/vanta/` (WebP only: gallery, thumbs, white,
  cutout, model desktop/mobile; ~33.6 MB on disk — 21.5 MB excluding transparent cutouts).
  `public/vanta/` is generated and git-ignored.
- **Never serve** `original/`, `*.png` masters, `asset.json`, outfit manifests or the skipped
  `IMAGE-011` group (duplicate of IMAGE-001, does not exist).
- **Non-purchasable record** `IMAGE-001-P02` (the striped "shirt" that is part of the
  IMAGE-001-P01 sweatshirt design) is excluded from the catalog and never rendered.
- **Verification flags** come straight from the manifests: 3 Alternative (IMAGE-003-P06,
  IMAGE-012-P01, IMAGE-012-P03) and 4 Similar/Partial (IMAGE-004-P01, IMAGE-004-P03, IMAGE-010-P03,
  IMAGE-012-P02); the other 22 are Verified. Known intentional colour differences (look-07 white
  trousers, look-10 light-grey sweatpants, look-05/06 brown-strap watches, look-03 black/gold watch,
  look-11 cream/brown tee) are as delivered and must not be "fixed".
- **Git:** the repository's `.git` file points to a worktree gitdir that no longer exists
  (`C:/Users/Kader/Desktop/vanta-new/.git/worktrees/objective-borg-bc07a8`), so `git` commands fail
  until the repo metadata is restored or the project is re-initialised. Files are on disk; nothing
  was committed.
