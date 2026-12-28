# VANTA — PRODUCTION ASSET LIBRARY INTEGRATION BRIEF

**Revision:** 2026-12-27 — **outfit-model images replaced** with base-locked edits of the original reference person (see §1 and §2). Re-sync `public/vanta/` after pulling this update.

**Audience:** the coding agent working in `C:\Users\Kader\Desktop\New-Vanta` (formerly `vanta-new`; Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · GSAP).
**Subject:** integrate the finished VANTA production asset library that is already in the repo at `data/VANTA_PRODUCTION_ASSETS/`.
**Read first:** `AGENTS.md` in the repo root and the installed Next.js docs under `node_modules/next/dist/docs/` (this Next.js version has breaking changes).

---

## 0. Mission

The product research, product photography and AI model photography are **finished**. Your job is to wire the real assets and real product data into the existing application — the runway, the "IN THIS LOOK" panel, the clothing rail, product cards and the bag — replacing the mock products (`primal-001`, `silk-002`, `twill-003` …) and the placeholder look images in `public/assets/looks/`.

The library is the **single source of truth** for:
- which 29 products exist, their real retailer titles, retailers, prices (checked 24 Dec 2026) and product URLs;
- which products belong to which of the 11 looks;
- every image (model photo, pure-white catalogue photo, WebP gallery, thumbnail, transparent cutout).

**Hard rules**
- Do **not** modify, rename, move, re-compress or delete anything inside `data/VANTA_PRODUCTION_ASSETS/`. Treat it as read-only source data.
- Do **not** invent products, prices, discounts, stock numbers, sizes, fabric compositions or sustainability claims. The library has none of those except what is listed in §6.
- Do **not** use the Pinterest reference photos (`data/one.jpg … twelve.jpg`) as website assets — they are internal styling references only.
- Do **not** use `IMAGE-011` (it was skipped as a duplicate of IMAGE-001 and does not exist in the library) and do **not** bring back any rejected candidate.
- Do **not** regenerate or re-research images. If something is missing, document it in the existing HUMAN ACTION REQUIRED document instead of faking it.

---

## 1. What is in the library

```
data/VANTA_PRODUCTION_ASSETS/
├── ASSET_COMPLETION_REPORT.md          ← human-readable summary of what was collected/generated + known limitations
├── MASTER_ASSET_MANIFEST.json          ← index of everything (read this first in code)
├── shared-products/<ASSET-ID>/         ← 12 products used by more than one look (stored once)
├── IMAGE-001/
│   ├── products/P01 … P05/             ← either a full asset (see below) or asset-ref.json / asset-status.json
│   ├── outfit-model/
│   │   ├── vanta-look-01.png           ← 1664×2496 RGB, pure #FFFFFF background (master, ~1.0–2.1 MB)
│   │   ├── vanta-look-01-desktop.webp  ← 1400×2100, 33–125 KB  → use this in the UI
│   │   └── vanta-look-01-mobile.webp   ← 800×1200, 15–41 KB    → use this on mobile
│   └── outfit-manifest.json
├── IMAGE-002/ … IMAGE-010/ , IMAGE-012/   (same structure)
```

**Look numbering (important):**

| Library group | Website look | Model image |
|---|---|---|
| IMAGE-001 | look-01 | `IMAGE-001/outfit-model/vanta-look-01.png` |
| IMAGE-002 | look-02 | `IMAGE-002/outfit-model/vanta-look-02.png` |
| IMAGE-003 | look-03 | `IMAGE-003/outfit-model/vanta-look-03.png` |
| IMAGE-004 | look-04 | `IMAGE-004/outfit-model/vanta-look-04.png` |
| IMAGE-005 | look-05 | `IMAGE-005/outfit-model/vanta-look-05.png` |
| IMAGE-006 | look-06 | `IMAGE-006/outfit-model/vanta-look-06.png` |
| IMAGE-007 | look-07 | `IMAGE-007/outfit-model/vanta-look-07.png` |
| IMAGE-008 | look-08 | `IMAGE-008/outfit-model/vanta-look-08.png` |
| IMAGE-009 | look-09 | `IMAGE-009/outfit-model/vanta-look-09.png` |
| IMAGE-010 | look-10 | `IMAGE-010/outfit-model/vanta-look-10.png` |
| **IMAGE-012** | **look-11** | `IMAGE-012/outfit-model/vanta-look-12.png` ← note the `12` in the file name; the website look is the 11th |

There are **11 looks**, **29 unique products**, **54 product records** (a record = a product as it appears in one look), and **1 non-purchasable record** (`IMAGE-001-P02`, the striped "shirt" that is actually part of the IMAGE-001-P01 sweatshirt's fake-layer design — never render it as a product).

**How a product folder is laid out**

| Folder / file | Content | Use in the website |
|---|---|---|
| `original/` | Highest-resolution retailer file, untouched (JPEG/PNG/WebP) | **Archive only — never reference in UI** |
| `optimized/gallery/NN.webp` | WebP, longest side ≤1600 px | Product detail page gallery |
| `optimized/thumbs/NN.webp` | WebP, longest side ≤800 px | Cards, rail thumbnails, look panel thumbnails |
| `white/NN.png` | **2000×2000 pure #FFFFFF catalogue image**, product centred (product occupies ≤1700 px box) | Master catalogue image (download/zoom) |
| `white/NN.webp` | Same, 1200×1200 WebP | **Preferred catalogue image in the UI** (white background cards) |
| `cutout/NN.png` · `cutout/NN.webp` | Transparent RGBA cutout (trimmed to subject, 3 % padding) | Clothing rail / hanger / floating product overlays |
| `asset.json` | Metadata for the whole product (see §3) | Read at build time |
| `asset-ref.json` | Only in `IMAGE-xxx/products/Pyy/` when the product is shared: points to `shared-products/<ASSET-ID>/` | Resolve the real folder from it |
| `asset-status.json` | Only in `IMAGE-001/products/P02/` (`purchasable: false`) | Skip — not a product |

`NN` is the 1-based gallery index (`01`, `02`, …). Some indices are skipped on purpose (excluded colour variants, size charts, collages) — always iterate over `asset.json → files[]`, never assume `01..N` are contiguous. The **hero** image of a product is `asset.json → hero_white` (fallback: first file's `white_webp`) and `hero_original`.

---

## 2. Which file to use where

| UI need | File to use | Notes |
|---|---|---|
| Runway model | `outfit-model/vanta-look-NN-desktop.webp` / `-mobile.webp` | 2:3 portrait, **pure white background, no alpha**, full body head-to-shoes. **These are photo edits of the original reference person** (same person, pose, phone-in-hand mirror-selfie framing; only the clothing/accessories were replaced by the verified products) — not newly generated models. Design the stage white / near-white so the image blends; do not place it on a dark or busy background (a white rectangle would show). `mix-blend-mode: multiply` works on light backgrounds if needed. |
| Look "flat-lay" / look card | Compose from the look's product `white/NN.webp` images in React (grid of the look's products) **or** use the hero white image of the look's main garment | The library has **no look-level flat-lay**; do not use the Pinterest photo. |
| "IN THIS LOOK" product thumbnails | `optimized/thumbs/NN.webp` or `white/<hero>.webp` | `object-contain` on white. |
| Product detail gallery | `optimized/gallery/NN.webp` (all files) | Large, zoom-friendly. |
| Clothing rail / hanger | `cutout/NN.webp` (transparent) or `white/NN.webp` | Check `cutout_kind`: `"garment/product cutout"` = clean garment-only cutout; `"subject cutout (photo shows model/scene)"` = the retailer photo showed a model, so the cutout contains the model. Prefer garment-only cutouts for the rail where available. |
| Product card | `optimized/thumbs/NN.webp` or `white/<hero>.webp` | |
| Product page zoom / download | `white/NN.png` (2000²) | Heavy — only on demand. |

---

## 3. Manifests — exact shapes

### `MASTER_ASSET_MANIFEST.json`
```jsonc
{
  "outfit_batches": ["IMAGE-001", …, "IMAGE-012"],
  "skipped_groups": [{ "reference_image_id": "IMAGE-011", "reason": "…" }],
  "totals": { "outfit_batches_processed": 11, "unique_products": 29, "purchasable_product_records": 54, "non_purchasable_records": 1, "shared_products": 12, "product_images_kept": 117, "white_background_catalogue_images": 116, "transparent_cutouts": 117, "model_images_generated": 11, "original_files_bytes": 47889101 },
  "folder_conventions": { … },
  "shared_products": { "IMAGE-001-P04": { "asset_dir": "shared-products/IMAGE-001-P04", "used_by": ["IMAGE-001-P04", …], "product_url": "…", "image_count": 5, "hero_white": "white/01.png", "asset_manifest": "shared-products/IMAGE-001-P04/asset.json" } },
  "assets_index": { "<ASSET-ID>": { "asset_dir", "shared", "used_by", "product_url", "retailer", "page_title", "report_price", "selected_variant", "image_count", "hero_original", "hero_white", "excluded_images", "asset_manifest" } },
  "products_index": [{ "product_id", "group", "asset_id", "asset_dir", "shared", "status", "retailer", "product_url", "image_count", "hero_white", "completion" }],
  "outfit_group_summaries": [{ "reference_image_id", "reference_photo", "manifest", "model_image", "model_qc_status", "products", "non_purchasable_records", "status" }],
  "model_images": [{ "group", "file", "qc" }],
  "discarded_generations": [ … ]
}
```

### `IMAGE-xxx/outfit-manifest.json`
```jsonc
{
  "reference_image_id": "IMAGE-001",
  "reference_photo": "one.jpg",                    // internal reference only
  "model_image": {
    "filename": "outfit-model/vanta-look-01.png", "width": 1664, "height": 2496,
    "background": "#FFFFFF", "desktop_webp": "outfit-model/vanta-look-01-desktop.webp",
    "mobile_webp": "outfit-model/vanta-look-01-mobile.webp",
    "edit_mode": "photo edit with the original person as locked base image — not a new model generation",
    "generation_model": "hy-image-3.5-official (base-locked image edit, 2K, 2:3)",
    "identity_preserved": true, "pose_preserved": true, "framing_preserved": true,
    "qc_status": "PASSED", "qc_notes": "…", "qc_checks": { "same original person": true, … }
  },
  "product_count": 4,
  "non_purchasable_records": ["IMAGE-001-P02"],
  "products": [
    {
      "product_id": "IMAGE-001-P01",              // record id as it appears in this look
      "product_name": "Cream polo-collar sweatshirt …",  // describes the garment in the Pinterest reference — NOT the shop title
      "category": "Sweatshirt",
      "record_status": "VERIFIED",                 // VERIFIED | ALTERNATIVE | PARTIAL | INCLUDED
      "retailer": "Zair BD (zairbd.com)",
      "product_url": "https://zairbd.com/collections/…?variant=47713015660633",
      "report_candidate": "ZAIR'S Korean Oversized Sweatshirt - Off-White (Zair BD)",  // the real purchasable product
      "report_candidate_colour": "Off-white body; blue & white striped shirt collar …",
      "report_price": "৳1,150",
      "purchasable": true,
      "asset_location": { "type": "shared", "asset_id": "IMAGE-001-P01", "asset_dir": "shared-products/IMAGE-001-P01", "asset_manifest": "…/asset.json", "shared_with": ["IMAGE-002-P01"] },
      "hero_original": "original/01.jpg", "hero_white": "white/01.png",
      "gallery": { "image_count": 4, "images": [
        { "original": "original/01.jpg", "format": "PNG", "original_width": 1122, "original_height": 1402,
          "gallery_webp": "optimized/gallery/01.webp", "thumb_webp": "optimized/thumbs/01.webp",
          "white_png": "white/01.png", "white_webp": "white/01.webp",
          "cutout_png": "cutout/01.png", "cutout_webp": "cutout/01.webp",
          "cutout_kind": "subject cutout (photo shows model/scene)" }
      ]},
      "excluded_images": [{ "index": 5, "reason": "size chart (not a product photograph)" }],
      "asset_completion_status": "complete_with_limitations",
      "limitations": ["…"]
    }
  ]
}
```

### `<asset dir>/asset.json`
```jsonc
{
  "asset_id": "IMAGE-001-P01", "asset_dir": "shared-products/IMAGE-001-P01", "shared": true,
  "used_by": ["IMAGE-001-P01", "IMAGE-002-P01"],
  "url": "https://zairbd.com/collections/…", "retailer": "Zair BD (zairbd.com)",
  "page_title": "ZAIR'S Korean Oversized Sweatshirt - Off-White",   // real retailer title (may contain HTML entities — decode)
  "page_price": "…", "report_candidate": "…", "report_colour": "…", "report_price": "৳1,150",
  "selected_variant": { "sku_id": "…", "attributes": { … }, "match": { … } },   // Daraz: SKU + colour attrs; Shopify: options/variants
  "image_count": 4, "hero_original": "original/01.jpg", "hero_white": "white/01.png",
  "files": [{ "index": 1, "original": "original/01.jpg", "format": "PNG", "original_width": 1122, "original_height": 1402, "original_bytes": 110383, "source_url": "…", "gallery_webp": "optimized/gallery/01.webp", "gallery_width": 1122, "gallery_height": 1402, "gallery_bytes": 52394, "thumb_webp": "optimized/thumbs/01.webp", "thumb_width": 640, "thumb_height": 800, "thumb_bytes": 19370, "white_png": "white/01.png", "white_webp": "white/01.webp", "white_canvas": [2000, 2000], "white_subject_px": [1360, 1700], "white_scale": 1.212, "white_upscaled": true, "cutout_png": "cutout/01.png", "cutout_webp": "cutout/01.webp", "cutout_kind": "subject cutout (photo shows model/scene)" }],
  "excluded_images": [ … ]
}
```

### `asset-ref.json` (shared product seen from another look)
```jsonc
{ "product_id": "IMAGE-003-P04", "shared_asset": true, "asset_id": "IMAGE-001-P04", "asset_dir": "shared-products/IMAGE-001-P04", "relative_path": "../../../../shared-products/IMAGE-001-P04", "asset_manifest": "../../../../shared-products/IMAGE-001-P04/asset.json" }
```

**Resolution rule:** for a record's `products/Pyy/` folder → if `asset-ref.json` exists, the real asset dir is `shared-products/<asset_id>/`; otherwise it is the product folder itself. `outfit-manifest.json` already contains the resolved `asset_location.asset_dir` — prefer reading that.

---

## 4. Serving the files from Next.js

`data/` is **not** served by Next.js. Pick **one** of these and document it:

**Option A (recommended) — copy only browser-bound derivatives into `public/`.**
Write `scripts/sync-vanta-assets.mjs` that reads `MASTER_ASSET_MANIFEST.json` and copies, preserving relative paths, into `public/vanta/`:
- `*/optimized/gallery/*.webp`, `*/optimized/thumbs/*.webp`, `*/white/*.webp`, `*/cutout/*.webp`, `*/outfit-model/*.webp` (desktop + mobile only),
- **not** `original/`, **not** `*.png`, **not** manifests.
The served payload is ≈ **22.2 MB** (gallery 11.3 MB + thumbs 4.3 MB + white WebP 5.6 MB + model WebP ≈ 1.0 MB). UI paths become `/vanta/<asset_dir>/white/01.webp` etc.
Keep `data/VANTA_PRODUCTION_ASSETS/` as the master library. It is ~308 MB / 930 files — add it to `.gitignore` (or Git LFS) so the repo does not carry it; the sync script is the bridge.

**Option B — route handler.** `app/vanta-assets/[...path]/route.ts` streaming files from `data/VANTA_PRODUCTION_ASSETS` with correct `Content-Type` and `Cache-Control: public, max-age=31536000, immutable`, then use that URL as `src`. Only if you specifically do not want a copy in `public/`.

**next/image notes**
- Local paths only; add `sizes` that match the real layout; `priority` only on the first active model.
- **Never send the model PNG to the browser** (1.0–2.1 MB) — use the `-desktop.webp` / `-mobile.webp` variants (e.g. `<picture>` with a `max-width: 768px` source, or `next/image` + `sizes`).
- Model images are 1664×2496 (2:3). The current `Model.tsx` uses `object-cover object-top` in a 430 px container — with a 2:3 image this can crop the shoes or sides; use `object-contain object-bottom` (or a 2:3 container) so the **full body including footwear is always visible**.
- `white/` images are 2000×2000 with the product centred inside a ~1700 px box → use `object-contain` on a white surface; never `object-cover`.
- `cutout/` images have alpha → `object-contain`, and only place them on backgrounds you have visually checked.

---

## 5. Mapping onto the current code

**Current state (verify before changing):** 7 mock products in `data/products.ts` (images point at `lh3.googleusercontent.com`), 11 placeholder looks in `data/runway.ts` (`/assets/looks/look-NN/model.webp`, `flatlay.webp`, `original.jpg`), consumed by `components/runway/Runway.tsx`, `Model.tsx`, `ProductPanel.tsx`, `components/rail/Rail.tsx`, `RailItem.tsx`, `components/products/ProductCard.tsx`, via `lib/products.ts`, `models/product.ts`, `lib/cart.tsx`.

1. **Generator script — `scripts/build-vanta-catalog.mjs`** (plain Node, no new deps). It reads `MASTER_ASSET_MANIFEST.json`, every `outfit-manifest.json` and each asset's `asset.json`, and writes typed data files (e.g. `data/vanta/catalog.generated.ts` or `.json` + a thin typed wrapper):
   - **One canonical product per `asset_id` (29)** — `id` = asset id (e.g. `IMAGE-001-P04`), `title` = `asset.json → page_title` (HTML-decoded; fall back to `report_candidate`), `category` = product record `category`, `retailer`, `productUrl` = `url`, `priceText` = `report_price` (keep the ৳ string), `priceCheckedOn: "2026-12-24"`, `colourText` = `report_colour`, `verification` = `"alternative" | "partial" | "verified"` (see §6), `sizes` (see §6, else `null`), `looks: string[]` (look ids from `used_by` mapped through the look table), `shared`, `assetDir`, and the image sets (`heroWhite`, `heroGallery`, `catalogue[]`, `gallery[]`, `thumbs[]`, `cutouts[]` with `cutoutKind`).
   - **11 looks** — `id` `look-01 … look-11`, `lookNumber`, `sourceGroup` (`IMAGE-001 … IMAGE-012`), `name` `LOOK 01 …`, `modelDesktop`, `modelMobile`, `products: string[]` = the look's **purchasable** `asset_location.asset_id` values (never include `IMAGE-001-P02`), `referencePhoto` (internal, never rendered).
   - Slug: stable and URL-safe, e.g. `image-001-p04-bata-surge-white-sneakers` or simply `image-001-p04` — pick one scheme and keep it.
2. **Replace mock data**: `data/products.ts` and `data/runway.ts` re-export from the generated catalog (or are replaced). Remove the `googleusercontent.com` image URLs and the placeholder `/assets/looks/*` usage. Keep `lib/products.ts` helper signatures working (or update call-sites).
3. **Extend `models/product.ts`** with the fields above (optional fields so existing cart code keeps compiling): `productCode`, `retailer`, `productUrl`, `priceText`, `priceCheckedOn`, `verification`, `colourText`, `looks`, `assetDir`, `images` sets. Drop or neutralise mock-only fields that would be lies for real products: `inventory`, `inStock` as a hard boolean, `sustainability`, `fabric` — do not fabricate values for them.
4. **`flatlayImage`** in `RunwayLook`: the library has no look flat-lays. Either (a) compose the look's product `white` images in React as the look card, or (b) set it to the look's main-garment white image. `originalImage` (Pinterest) must not be rendered anywhere.
5. **`modelVideo`**: stays `""`. The runway uses the static model images with website-controlled transitions (GSAP), as agreed. Walking-model video remains a HUMAN ACTION REQUIRED item.
6. **`ProductPanel`** (`IN THIS LOOK`): products = `look.products`; show title, `priceText`, retailer, a subtle badge for `alternative` / `partial`; primary action = outbound link to `productUrl` (`target="_blank" rel="noopener noreferrer"`, label e.g. "View at Daraz BD ↗"); size chips only when `sizes` is a non-empty array, otherwise a note like "Select size on the retailer's page"; "Add to bag" keeps using `lib/cart.tsx` with `{ productId: id, size, color: colourText, quantity }` — no fake checkout.
7. **`Rail` / `RailItem`**: list all 29 canonical products **once each** (shared products appear in several looks but once in the rail); use cutout or white images; keep the empty-hanger interaction.
8. **`ProductCard`**: `thumb`/white image, title, `priceText`, retailer, verification badge.
9. **`BrandStory` / `FabricFlip`**: the library has no fabric macro photos and no brand logo — leave the documented placeholders and keep the HUMAN ACTION REQUIRED list accurate (walking-model video, fabric photography, logo).

---

## 6. Truthful product data — rules

- **Prices:** only `report_price` / `price` from the manifests (strings like `৳1,150`), checked **24 Dec 2026** at the retailer. Show them as text with the check date (e.g. "৳1,150 · checked 24 Dec 2026"). No discounts, no compare-at prices, no decimal reformatting.
- **Stock:** the research only recorded "listing active" at that date. Do **not** show "in stock", inventory counts or low-stock urgency.
- **Verification flags** (already computed in the manifests, also listed in §8):
  - `ALTERNATIVE` (3 products): `IMAGE-003-P06` OLEVS watch, `IMAGE-012-P01` OneUmmah raglan tee, `IMAGE-012-P03` white/black sneakers — human-supplied alternatives that differ in colour/detail from the Pinterest reference. Show a small "Alternative" tag; never present them as an exact match.
  - `PARTIAL` (4 products): `IMAGE-004-P01` maroon polo sweatshirt, `IMAGE-004-P03` pleated trousers (also used as `IMAGE-007-P02`), `IMAGE-010-P03` sweatpants, `IMAGE-012-P02` wide-leg pants — close but not exact. Show a subtle "Similar" tag.
  - Everything else: `VERIFIED`.
- **Known intentional colour differences — do not "fix":** look-02 wears the **off-white** Zair pullover (Pinterest shows grey); look-04 and look-07 wear the **white** trousers variant (Pinterest shows beige / black); look-10 wears **light-grey** sweatpants (Pinterest shows black); look-05/06 watches have a brown leather strap; look-03 watch is black/gold; look-11 (IMAGE-012) tee is cream with light-coffee brown sleeves, not teal/green, and the sneakers are white with black stripes. In every case the edited model photo follows the verified product.
- **Model photos are base-locked edits of the original reference person** (mirror-selfie pose, phone in hand, original background removed to pure #FFFFFF). Some catalogued accessories are **not worn** in the edited photos: sunglasses in looks 03, 08, 09 (the original person does not wear them and the face is covered by the phone), the khaki cap in look 10 (original hair kept), the ring in look 05 (hand in pocket; its watch was placed on the raised arm's wrist). The thin silver pendant chain in look 09 and the chain in look 06 are part of the original photo, not look products. Do not caption these accessories as worn on the model; per-look details are in `outfit-manifest.json → model_image.qc_notes`.
- **Sizes:** only four products have known size lists (from the retailer pages): Zair sweatshirt `M, L, XL`; OneUmmah raglan `L, XL, XXL`; Bata SURGE `5, 6, 7, 8, 9, 10`; North Star Run 76 `6, 7, 8, 9, 10`. For every other product `sizes` = `null` (Daraz listings are single-size SKUs) → no size chips, or a single "One size / select at retailer" state.
- **Excluded images** (`asset.json → excluded_images`) are other colour variants, size charts or collages — never render them, never download them again.
- `IMAGE-001-P02` is **not a product** (part of the P01 sweatshirt design) — never show it as a separate item.
- Cutout type: use `cutout_kind` to decide whether a cutout is a clean garment (`garment/product cutout`) or includes a model (`subject cutout (photo shows model/scene)`).

---

## 7. Order of work & acceptance checks

1. Read `AGENTS.md` + relevant installed Next.js docs. Confirm you are in `C:\Users\Kader\Desktop\New-Vanta`.
2. Add `scripts/build-vanta-catalog.mjs` + generated data; run it; commit the generated files.
3. Add `scripts/sync-vanta-assets.mjs` (Option A) or the route handler (Option B); run it; verify `public/vanta/` size (~22 MB) and that `original/` and `*.png` are **not** copied.
4. Rewire `models/`, `lib/products.ts`, `data/products.ts`, `data/runway.ts`, `Runway.tsx`, `Model.tsx`, `ProductPanel.tsx`, `Rail.tsx`, `RailItem.tsx`, `ProductCard.tsx`.
5. Checks (report honestly which were done):
   - `npx tsc --noEmit`, `npm run lint`, `npm run build`.
   - `npm run dev` + real browser: 11 looks navigable; every model image loads (200, WebP); product counts per look = **4, 3, 6, 5, 6, 5, 4, 5, 6, 6, 4**; rail shows **29** products; a shared product (e.g. `IMAGE-001-P04` white sneakers) appears in all 8 looks it belongs to but once in the rail; no `googleusercontent.com` or `/assets/looks/` requests remain; no 404s in the console; mobile viewport works; bag add/remove works with size selection where available.
   - No layout shift when model images load; shoes never cropped; white catalogue images centred on white.
6. Update HUMAN ACTION REQUIRED (walking-model video, fabric photos, brand logo) and state what is still a placeholder.

---

## 8. Quick-reference tables (generated from the manifests)

### 8.1 Looks

- **look-01** ← `IMAGE-001` · model `IMAGE-001/outfit-model/vanta-look-01-desktop.webp` (+ `-mobile.webp`, master `vanta-look-01.png`) · 4 products: `IMAGE-001-P01`, `IMAGE-001-P03`, `IMAGE-001-P04`, `IMAGE-001-P05`
- **look-02** ← `IMAGE-002` · model `IMAGE-002/outfit-model/vanta-look-02-desktop.webp` (+ `-mobile.webp`, master `vanta-look-02.png`) · 3 products: `IMAGE-001-P01`, `IMAGE-002-P02`, `IMAGE-002-P03`
- **look-03** ← `IMAGE-003` · model `IMAGE-003/outfit-model/vanta-look-03-desktop.webp` (+ `-mobile.webp`, master `vanta-look-03.png`) · 6 products: `IMAGE-003-P01`, `IMAGE-003-P02`, `IMAGE-001-P03`, `IMAGE-001-P04`, `IMAGE-003-P05`, `IMAGE-003-P06` (alternative)
- **look-04** ← `IMAGE-004` · model `IMAGE-004/outfit-model/vanta-look-04-desktop.webp` (+ `-mobile.webp`, master `vanta-look-04.png`) · 5 products: `IMAGE-004-P01` (partial), `IMAGE-004-P02`, `IMAGE-004-P03` (partial), `IMAGE-001-P04`, `IMAGE-004-P05`
- **look-05** ← `IMAGE-005` · model `IMAGE-005/outfit-model/vanta-look-05-desktop.webp` (+ `-mobile.webp`, master `vanta-look-05.png`) · 6 products: `IMAGE-005-P01`, `IMAGE-004-P02`, `IMAGE-002-P02`, `IMAGE-001-P04`, `IMAGE-005-P05`, `IMAGE-005-P06`
- **look-06** ← `IMAGE-006` · model `IMAGE-006/outfit-model/vanta-look-06-desktop.webp` (+ `-mobile.webp`, master `vanta-look-06.png`) · 5 products: `IMAGE-006-P01`, `IMAGE-003-P02`, `IMAGE-002-P02`, `IMAGE-001-P04`, `IMAGE-005-P06`
- **look-07** ← `IMAGE-007` · model `IMAGE-007/outfit-model/vanta-look-07-desktop.webp` (+ `-mobile.webp`, master `vanta-look-07.png`) · 4 products: `IMAGE-007-P01`, `IMAGE-004-P03` (partial), `IMAGE-001-P04`, `IMAGE-001-P05`
- **look-08** ← `IMAGE-008` · model `IMAGE-008/outfit-model/vanta-look-08-desktop.webp` (+ `-mobile.webp`, master `vanta-look-08.png`) · 5 products: `IMAGE-008-P01`, `IMAGE-002-P02`, `IMAGE-001-P04`, `IMAGE-001-P05`, `IMAGE-003-P05`
- **look-09** ← `IMAGE-009` · model `IMAGE-009/outfit-model/vanta-look-09-desktop.webp` (+ `-mobile.webp`, master `vanta-look-09.png`) · 6 products: `IMAGE-009-P01`, `IMAGE-003-P02`, `IMAGE-009-P03`, `IMAGE-001-P04`, `IMAGE-001-P05`, `IMAGE-003-P05`
- **look-10** ← `IMAGE-010` · model `IMAGE-010/outfit-model/vanta-look-10-desktop.webp` (+ `-mobile.webp`, master `vanta-look-10.png`) · 6 products: `IMAGE-010-P01`, `IMAGE-004-P02`, `IMAGE-010-P03` (partial), `IMAGE-002-P03`, `IMAGE-010-P05`, `IMAGE-004-P05`
- **look-11** ← `IMAGE-012` · model `IMAGE-012/outfit-model/vanta-look-12-desktop.webp` (+ `-mobile.webp`, master `vanta-look-12.png`) · 4 products: `IMAGE-012-P01` (alternative), `IMAGE-012-P02` (partial), `IMAGE-012-P03` (alternative), `IMAGE-012-P04`

### 8.2 Products (29 unique — canonical records)

| asset_id | Shop title (asset.json → page_title) | Category | Retailer | Price (24 Dec 2026) | Imgs | Shared → looks | Flag | hero_white | Product URL |
|---|---|---|---|---|---|---|---|---|---|
| `IMAGE-001-P01` | ZAIR'S Korean Oversized Sweatshirt - Off-White | Sweatshirt | Zair BD | ৳1,150 | 4 | yes → 2 looks | verified | `white/01.png` | https://zairbd.com/collections/korean-sweatshirts/products/zairs-korean-swe… |
| `IMAGE-001-P03` | 1pc Vintage Style Men's Black Washed Distressed Loose Wide… | Jeans | Daraz BD | ৳3,232 | 6 | yes → 2 looks | verified | `white/01.png` | https://www.daraz.com.bd/products/-i1587550370.html |
| `IMAGE-001-P04` | BATA (MEN) SURGE MENS CASUAL | Sneakers | Bata BD | ৳2,999 | 5 | yes → 8 looks | verified | `white/01.png` | https://www.batabd.com/products/bata-men-surge-mens-casual |
| `IMAGE-001-P05` | CURREN Men's Business Watch Black Leather Strap with Auto D… | Watch | Daraz BD | ৳1,871 | 7 | yes → 4 looks | verified | `white/01.png` | https://www.daraz.com.bd/products/curren-i571053322.html |
| `IMAGE-002-P02` | Light Blue Unisex Wide Leg Baggy Jeans / Premium Denim / Lo… | Jeans | Daraz BD | ৳979 | 4 | yes → 4 looks | verified | `white/03.png` | https://www.daraz.com.bd/products/-i1585391694.html |
| `IMAGE-002-P03` | NORTH STAR RUN 76 MENS CANVAS F.TIME | Sneakers | Bata BD | ৳5,999 | 5 | yes → 2 looks | verified | `white/01.png` | https://www.batabd.com/products/north-star-run-76-mens-canvas-f-time |
| `IMAGE-003-P01` | Royal Blue Cotton Long Sleeves Casual Shirt For Men / Daraz… | Shirt | Daraz BD | ৳950 | 2 | no → 1 look | verified | `white/01.png` | https://www.daraz.com.bd/products/-i100003447.html |
| `IMAGE-003-P02` | Round Neck Plain White T-shirts For men, solid color t-shir… | T-shirt | Daraz BD | ৳109 | 3 | yes → 3 looks | verified | `white/01.png` | https://www.daraz.com.bd/products/-i343963978.html |
| `IMAGE-003-P05` | New Black Best Quality Highly Durable Sunglass For Men 0044… | Sunglasses | Daraz BD | ৳750 | 7 | yes → 3 looks | verified | `white/01.png` | https://www.daraz.com.bd/products/new-black-best-quality-highly-durable-sun… |
| `IMAGE-003-P06` | Olevs Business Quartz Watch for Men Luxury Diamond Dial Sta… | Watch | Daraz BD | ৳1,250 | 1 | no → 1 look | ALTERNATIVE | `white/01.png` | https://www.daraz.com.bd/products/olevs-business-quartz-watch-for-men-luxur… |
| `IMAGE-004-P01` | Men's Premium  Polo Sweatshirt with Black Collar & Cuff / F… | Sweatshirt | Daraz BD | ৳350 | 2 | no → 1 look | PARTIAL | `white/01.png` | https://www.daraz.com.bd/products/-i1614854545.html |
| `IMAGE-004-P02` | Men'S Full Sleeve White  Formal Shirt White - Formal Shirt… | Shirt | Daraz BD | ৳550 | 4 | yes → 3 looks | verified | `white/01.png` | https://www.daraz.com.bd/products/-i104188056.html |
| `IMAGE-004-P03` | Men's Korean Pleated Loose Trousers - Wide Leg Formal Pants… | Trousers | Daraz BD | ৳1,190 | 2 | yes → 2 looks | PARTIAL | `white/01.png` | https://www.daraz.com.bd/products/-i1600250011.html |
| `IMAGE-004-P05` | Men's Rectangular Double Dog Tag Necklace Stainless Steel M… | Necklace | Daraz BD | ৳391 | 2 | yes → 2 looks | verified | `white/07.png` | https://www.daraz.com.bd/products/-i1573850566.html |
| `IMAGE-005-P01` | Ralph Lauren Cable-Knit Cotton Round Neck Sweater – Maroon… | Sweater | Daraz BD | ৳1,190 | 4 | no → 1 look | verified | `white/02.png` | https://www.daraz.com.bd/products/-i564696977.html |
| `IMAGE-005-P05` | Fashion Jewelry Finger Rings For Men / Daraz.com.bd | Ring | Daraz BD | ৳178 | 5 | no → 1 look | verified | `white/01.png` | https://www.daraz.com.bd/products/-i337355620-s1645200617.html?spm=a2a0e.85… |
| `IMAGE-005-P06` | YAZOLE 512 Top Luxury Brand Watch For Man Fashion Sports Me… | Watch | Daraz BD | ৳1,505 | 3 | yes → 2 looks | verified | `white/01.png` | https://www.daraz.com.bd/products/yazole-512-top-luxury-brand-watch-for-man… |
| `IMAGE-006-P01` | Fashion Casual Denim Jackets Men Hip-hop Streetwear Winter… | Jacket | Daraz BD | ৳7,633 | 3 | no → 1 look | verified | `white/06.png` | https://www.daraz.com.bd/products/fashion-casual-denim-jackets-men-hip-hop-… |
| `IMAGE-007-P01` | Men's Teal Blue & White Checkered Printed Full Sleeve Casua… | Shirt | Daraz BD | ৳746 | 4 | no → 1 look | verified | `white/01.png` | https://www.daraz.com.bd/products/-i1613619245.html |
| `IMAGE-008-P01` | Men's Premium Black Half Zipper High Neck Jacquard Sweater… | Sweater | Daraz BD | ৳2,000 | 3 | no → 1 look | verified | `white/02.png` | https://www.daraz.com.bd/products/-i563012599.html |
| `IMAGE-009-P01` | Men's Premium White Half Zipper High Neck Jacquard Sweater… | Sweater | Daraz BD | ৳2,000 | 3 | no → 1 look | verified | `white/01.png` | https://www.daraz.com.bd/products/-i563010798.html |
| `IMAGE-009-P03` | Trendy Solid Black Gabardine Cargo Pant for Men - 4 Pocket… | Trousers | Daraz BD | ৳990 | 4 | no → 1 look | verified | `white/01.png` | https://www.daraz.com.bd/products/-i1618002353.html |
| `IMAGE-010-P01` | Urban Studio Winter Round Neck Sweater for Men - Camel / Da… | Sweater | Daraz BD | ৳3,824 | 4 | no → 1 look | verified | `white/01.png` | https://www.daraz.com.bd/products/-i1618402980.html |
| `IMAGE-010-P03` | Men's Summer Sweatpants 6 Colors Wide Leg Sports Pants Comf… | Trousers | Daraz BD | ৳1,629 | 3 | no → 1 look | PARTIAL | `white/01.png` | https://www.daraz.com.bd/products/-i1609694996.html |
| `IMAGE-010-P05` | Fashion Dad Hat Snapback Cap Washed Cotton Adjustable Solid… | Cap | Daraz BD | ৳774 | 4 | no → 1 look | verified | `white/02.png` | https://www.daraz.com.bd/products/-i562339856.html |
| `IMAGE-012-P01` | MENS RAGLAN FULL SLEEVE T-SHIRT - UNIQUE BY NATURE | T-shirt | OneUmmah BD | ৳950 | 7 | no → 1 look | ALTERNATIVE | `white/01.png` | https://oneummahbd.shop/products/mens-raglan-full-sleeve-t-shirt-unique-by-… |
| `IMAGE-012-P02` | Cotton Wide Leg Pants for Men Loose Fit Straight Casual Tro… | Trousers | Daraz BD | ৳1,513 | 3 | no → 1 look | PARTIAL | `white/01.png` | https://www.daraz.com.bd/products/-i1579590275.html |
| `IMAGE-012-P03` | Sneakers for men white plain lace up trendy model classic s… | Sneakers | Daraz BD | ৳699 | 5 | no → 1 look | ALTERNATIVE | `white/01.png` | https://www.daraz.com.bd/products/sneakers-for-men-white-plain-lace-up-tren… |
| `IMAGE-012-P04` | Stainless Steel Silver Necklace Chain Men / Daraz.com.bd | Necklace | Daraz BD | ৳170 | 8 | no → 1 look | verified | `white/07.png` | https://www.daraz.com.bd/products/-i407099713.html |

---

*End of brief. If any manifest field you need is missing, derive it from the manifests listed in §3 — do not guess and do not edit the library.*
