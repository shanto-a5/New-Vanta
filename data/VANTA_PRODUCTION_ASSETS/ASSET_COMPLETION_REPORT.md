# VANTA — PRODUCTION ASSET LIBRARY · COMPLETION REPORT

**Generated:** 2026-12-25 · **Outfit-model images revised:** 2026-12-27 (base-locked edits of the original person)
**Source of truth:** `VANTA_PRODUCT_RESEARCH_VERIFIED_V3_HUMAN_UPDATED.html` (md5 `a03053fa0460ad814d40977e889ce02a` — **not modified**)
**Deliverable root:** `VANTA_PRODUCTION_ASSETS/`

---

## 1. Headline numbers

| Metric | Value |
|---|---|
| Outfit batches processed | **11** (`IMAGE-001` … `IMAGE-010`, `IMAGE-012`) |
| Batches skipped | 1 — `IMAGE-011` (duplicate of `IMAGE-001`, skipped as instructed) |
| Unique purchasable products (unique retailer URLs) | **29** |
| Purchasable product records across outfits | **54** |
| Non-purchasable records (kept for traceability) | 1 — `IMAGE-001-P02` (included in P01 design) |
| Shared products (used by >1 outfit, stored once) | **12** |
| Retailer images downloaded (raw) | 157 |
| Images rejected during curation | 40 (other colour variants, size charts, colour/promo collages) |
| **Product images kept** | **117** originals + 117 gallery WebP + 117 thumbnail WebP |
| **Pure-white 2000 × 2000 catalogue images** | **116** (PNG + 1200 px WebP) |
| **Transparent cutouts** | **117** (PNG + WebP) |
| **Outfit-model images (base-locked edits of the original person)** | **11 of 11** (1664 × 2496 PNG, pure `#FFFFFF`, 2:3) + desktop/mobile WebP |
| Model-image sets rejected | 1 complete earlier set (newly generated synthetic models — did not preserve the original person, see §5) + 2 look-12 attempts |
| Products with a missing / broken product URL | **0** |
| Products requiring human assistance before launch | **0 blocking** — 6 recommended for optional manual review (§7) |
| Total folder size | ≈ 308 MB (originals 48 MB · cutouts 107 MB · white catalogue 131 MB · WebP derivatives 16 MB · model PNG/WebP 20 MB) |

---

## 2. Folder structure delivered

```
VANTA_PRODUCTION_ASSETS/
├── IMAGE-001/
│   ├── products/
│   │   ├── P01/  → asset-ref.json  (shared → shared-products/IMAGE-001-P01/)
│   │   ├── P02/  → asset-status.json (NOT A SEPARATE PRODUCT — INCLUDED IN P01 DESIGN)
│   │   ├── P03/  → asset-ref.json  (shared → shared-products/IMAGE-001-P03/)
│   │   ├── P04/  → asset-ref.json  (shared → shared-products/IMAGE-001-P04/)
│   │   └── P05/  → asset-ref.json  (shared → shared-products/IMAGE-001-P05/)
│   ├── outfit-model/
│   │   ├── vanta-look-01.png            (1664×2496, pure #FFFFFF)
│   │   ├── vanta-look-01-desktop.webp   (1400 px)
│   │   └── vanta-look-01-mobile.webp    (800 px)
│   └── outfit-manifest.json
├── IMAGE-002/ … IMAGE-010/ , IMAGE-012/   (same structure)
├── shared-products/
│   └── IMAGE-001-P04/                    (example: Bata sneakers used in 8 outfits)
│       ├── original/  optimized/gallery/  optimized/thumbs/  cutout/  white/
│       └── asset.json
├── MASTER_ASSET_MANIFEST.json
└── ASSET_COMPLETION_REPORT.md
```

**Where the files of each product live**

* A product used by **one** outfit is stored directly in `IMAGE-xxx/products/Pyy/` with the full `original/ optimized/ cutout/ white/ asset.json` set.
* A product used by **several** outfits is stored **once** in `shared-products/<ASSET-ID>/`; every other group folder for that product holds an `asset-ref.json` with the relative path to the shared asset (no duplicate files).
* Every product folder keeps the **original product ID** (`IMAGE-xxx-Pyy`); the shared asset ID is the first product ID that uses the URL.

**Per-asset folder contents**

| Folder | Content |
|---|---|
| `original/` | Highest-resolution retailer files exactly as downloaded (never modified) |
| `optimized/gallery/` | WebP, longest side up to 1600 px, quality 82 |
| `optimized/thumbs/` | WebP, longest side up to 800 px, quality 78 |
| `white/` | **Pure `#FFFFFF` 2000 × 2000 catalogue image** per product photo — product centred, entire product visible, PNG (lossless) + 1200 px WebP |
| `cutout/` | Transparent PNG (trimmed to subject, 3 % padding) + WebP with alpha |
| `asset.json` | Full metadata: retailer, page title, URL, selected variant + attributes, per-file source URL, original/optimized/white/cutout dimensions and byte sizes, excluded images with reasons |

---

## 3. Product image collection — what was done

1. **Source pages re-used, not re-researched.** Each of the 29 unique URLs from the corrected V3 report was fetched once (Daraz BD, Bata BD, Zair BD, OneUmmah BD). No product research was repeated and no previously rejected candidate was brought back.
2. **Variant-accurate galleries.** For Daraz multi-colour listings the correct colour SKU was identified from the report's colour description and the page's selected image (image-similarity + colour-keyword matching), then only that SKU's gallery was collected. Images showing other colours, colour collages and size charts were excluded (40 files). Examples: YAZOLE → *Black Dial Brown Strap* (3 of 8 kept); OLEVS → black dial/black bracelet (1 of 4 kept); denim jacket → Brown only (3 of 7 kept); trousers → White; sweatpants → light grey; cap → khaki; necklace → silver; ring → silver; sneakers → white pairs only; Zair → off-white only (size chart dropped).
3. **Shared products downloaded once.** 12 assets are shared by 2–8 outfits (e.g. Bata SURGE white sneakers = 8 outfits, light-blue wide jeans = 4, CURREN watch = 4, white shirt = 3, white tee = 3, sunglasses = 3). They exist once in `shared-products/`.
4. **Highest-resolution originals kept** untouched. Where the CDN offered multiple sizes the original file was taken (e.g. 3276 × 4096 jeans, 2416 px sunglasses, 2500 px raglan tee).
5. **Optimized derivatives** generated with Pillow (LANCZOS, EXIF-corrected) — gallery WebP ≈1600 px and thumbnail WebP ≈800 px, no upscaling of the gallery/thumbnail versions.
6. **Pure-white catalogue images** — background removed with U2Net matting (rembg), composited on `#FFFFFF`, centred on a 2000 × 2000 canvas, entire product visible. 98 of 116 were gently upscaled (max 1.6×) so the product fills the canvas; 18 were large enough to be placed without upscaling. No product design, colour, logo or stitching was altered or invented.
7. **Transparent cutouts** — PNG + WebP with alpha. 44 of 117 are clean **garment/product-only cutouts** (e.g. sneakers, watches, ring, sunglasses, cap, necklace, tee, jacket, cargo, sweatpants, chain); the remainder come from retailer photos that show a model wearing the item, so their cutout is the model/subject (still usable for the rail, but not garment-only).
8. **No screenshots** of retailer pages were used; every asset is the original image file downloaded from the retailer CDN.

### Outfit-by-outfit collection summary

| Group | Ref photo | Purchasable products | Product images kept | Shared assets used | Model image | Model QC |
|---|---|---|---|---|---|---|
| IMAGE-001 | one.jpg | 4 (P01, P03, P04, P05) | 22 | P01, P03, P04, P05 | vanta-look-01.png | PASSED |
| IMAGE-002 | two.jpg | 3 (P01, P02, P03) | 13 | P01, P02, P03 | vanta-look-02.png | PASSED |
| IMAGE-003 | three.jpg | 6 (P01–P06) | 24 | P02, P03, P04, P05 | vanta-look-03.png | PASSED |
| IMAGE-004 | four.jpg | 5 (P01–P05) | 15 | P02, P03, P04, P05 | vanta-look-04.png | PASSED |
| IMAGE-005 | five.jpg | 6 (P01–P06) | 25 | P02, P03, P04, P06 | vanta-look-05.png | PASSED |
| IMAGE-006 | six.jpg | 5 (P01–P05) | 18 | P02, P03, P04, P05 | vanta-look-06.png | PASSED |
| IMAGE-007 | seven.jpg | 4 (P01–P04) | 18 | P02, P03, P04 | vanta-look-07.png | PASSED WITH NOTE |
| IMAGE-008 | eight.jpg | 5 (P01–P05) | 26 | P02, P03, P04, P05 | vanta-look-08.png | PASSED |
| IMAGE-009 | nine.jpg | 6 (P01–P06) | 29 | P02, P04, P05, P06 | vanta-look-09.png | PASSED |
| IMAGE-010 | ten.jpg | 6 (P01–P06) | 22 | P02, P04, P06 | vanta-look-10.png | PASSED |
| IMAGE-012 | twelve.jpg | 4 (P01–P04) | 23 | — | vanta-look-12.png | PASSED WITH NOTE |

*(Image counts are per group and include the images of shared assets referenced from other groups; the library stores each shared asset once.)*

**Non-purchasable record:** `IMAGE-001-P02` (striped shirt layer) — kept for traceability only. Its folder holds `asset-status.json` with `purchasable: false`; no image, no link, no white catalogue image. It is **not** a separate product (part of the Zair pullover's fake-layer construction).

---

## 4. Products with incomplete galleries or source-resolution limitations

**Incomplete galleries** (few usable images after removing other colour variants / size charts / collages):

| Product ID | Kept images | Why |
|---|---|---|
| IMAGE-003-P06 (OLEVS watch) | 1 | Listing gallery held 4 photos of 4 different dial colours; only the black-dial variant is the supplied product |
| IMAGE-003-P01 (royal blue shirt) | 2 | Retailer gallery has only 2 photos |
| IMAGE-004-P01 (maroon polo sweatshirt) | 2 | Retailer gallery has only 2 photos |
| IMAGE-004-P03 / IMAGE-007-P02 (pleated trousers) | 2 | Listing gallery mixed white/black/khaki/brown/grey; white only kept |
| IMAGE-004-P05 / IMAGE-010-P06 (dog-tag necklace) | 2 | Listing gallery mixed silver/black/gold; silver only kept |
| IMAGE-003-P02 / 006-P02 / 009-P02 (white tee) | 3 | 4th image was a size chart |
| IMAGE-005-P06 / IMAGE-006-P05 (YAZOLE watch) | 3 | 8-photo gallery mixed 6 strap/dial variants; brown-strap kept |
| IMAGE-006-P01 (brown denim jacket) | 3 | 7-photo gallery mixed black/brown/khaki + collage + promo detail panel |
| IMAGE-008-P01, IMAGE-009-P01 (half-zip sweaters) | 3 | 4th image was a size chart |
| IMAGE-010-P03 (sweatpants) | 3 | Gallery mixed 6 colours; light grey kept |
| IMAGE-012-P02 (white wide pants) | 3 | Gallery mixed 8 colours; white kept |

**Original resolution limitations** (largest original side):

| Product ID | Max resolution | Note |
|---|---|---|
| IMAGE-003-P01 | 800 px (second image 643 px) | Below the 1600 px gallery target — WebP derivatives capped at native size, white canvas product upscaled 1.6× |
| IMAGE-006-P01 | 800 px | Same |
| IMAGE-012-P02 | 800 px (one photo 500 px) | Same; the 500 px photo is low quality |
| IMAGE-012-P04 | 811 px (569–811 px) | Thin chain photos; all low resolution |
| IMAGE-001-P04 / IMAGE-002-P03 / IMAGE-003-P04 / IMAGE-004-P04 / IMAGE-005-P04 / IMAGE-006-P04 / IMAGE-007-P03 / IMAGE-008-P03 / IMAGE-009-P04 | 1000 px | Acceptable for gallery; below 1600 px target |
| IMAGE-005-P06 / IMAGE-006-P05 | 1000 px (800–1000) | Acceptable; no upscaling invented |
| IMAGE-010-P05 | 1000 px | Acceptable |
| IMAGE-005-P05 | 1024 px | Acceptable |
| All other products | 1086–4096 px | Meet or exceed the 1600 px gallery target |

**Failed automatic cutout (1 image):** `IMAGE-012-P04` photo `02.jpg` — the chain is too thin against the model's neck for U2Net; the cutout isolated only a tiny fragment, so it was removed from `cutout/` and `white/` (original and gallery WebP are retained). The same product's other 7 photos have white/cutout versions; hero is `white/07.png` (chain coils, product-only cutout).

**Products where the retailer only supplies model-worn photos** (their white images are subject cutouts, not garment-only): 13 assets are 100 % model shots and 12 are mixed; only 4 assets (Bata sneakers ×2 listings, sunglasses, YAZOLE watch, ring, cap, necklace…) have fully product-only galleries. Garment-only cutouts exist for 44 of 117 images. This is a retailer-source limitation, not a processing failure.

---

## 5. Outfit-model images — base-locked edits of the original person

**Objective (revised 2026-12-27).** The person on the left side of each reference photograph is the permanent base subject. The outfit-model images are **photo edits of that original person**, not newly generated models: the same person, hair, head, face, skin, body proportions, pose, arm / hand / finger positions, phone, leg stance, camera angle, perspective and framing are kept — only the clothing and accessories are replaced with the verified retailer products. The right-hand product panel of the reference is used only to understand the original outfit; it is never used as a model or composition reference.

**Workflow (per look).**
1. The left-hand person panel was cropped from the reference photo (right-hand product panel excluded), full height, and padded to 2:3 on white → the **locked base image** (1664 × 2496). The crop was never regenerated.
2. The edit was run in ImageGen edit mode with model **`hy-image-3.5-official`** (2K, 2:3): image 1 = locked base; images 2–5 = the actual retailer product photos of that look from this library (white catalogue hero images). The prompt listed every garment/accessory to replace with its product-accurate description (colour, construction, print, hardware) and required the person, pose and framing to stay untouched; the retailer photos are the only source of truth for the products and the retailer's own model is never copied.
3. **Background — no matting, no cut-out** (the earlier U2Net matte was what produced the outline/halo). The generator's near-white studio background was normalised to exact `#FFFFFF` with a smooth per-pixel gain field (≤ 1.10, faded to 1.0 inside the subject); pixels within 3 levels of white were then snapped to 255. Edge pixels receive the same local gain as the neighbouring background, so hair strands and fabric edges stay natural. A subtle natural contact shadow directly beneath the shoes is kept where the generator produced one.
4. Full-resolution QC against the original reference photo and the retailer product photos; the 10-point checklist is stored in every `outfit-manifest.json` → `model_image.qc_checks`.

**Output files per look:** `outfit-model/vanta-look-NN.png` (1664 × 2496, RGB, `#FFFFFF`), `…-desktop.webp` (1400 × 2100), `…-mobile.webp` (800 × 1200).

**Rejected versions:** the earlier set of 11 newly generated synthetic models (also `hy-image-3.5-official`) was rejected by the client on 2026-12-27 because it did not preserve the original person/pose; it is archived outside the deliverable (`D:/Temp/old_model_v1`). For look-12 two further base-locked attempts were rejected (v2: chest print good but sneaker lettering garbled; v2b: chest print tiny/garbled, sole text reversed) and **v2c** was selected.

**Where the verified product differs from the reference photo, the product wins** (as required):
- look-02: sweatshirt is the **off-white** Zair pullover (reference shows heather grey) — same striped collar/cuffs/shirt-tail hem and print.
- look-04 and look-07: trousers are the **white** pleated wide-leg product variant (look-04 reference shows beige, look-07 reference shows black).
- look-10: sweatpants are **light grey** (reference shows black).
- look-03: watch is the **black-dial / gold-tone-marker OLEVS** bracelet watch (reference shows a red dial).
- look-12: raglan tee has **light-coffee sleeves and the product's own 'UNIQUE BY NATURE' print** (reference shows green sleeves and a different print); sneakers are **white with black stripes** (reference shows green stripes).

**QC results (every look inspected at full resolution, base vs edit and against the product photos):**

| Look | Products verified in the edited photo | Verdict / notes |
|---|---|---|
| 01 | Off-white Zair pullover (striped collar, placket, striped cuffs, curved shirt-tail hem, blue 'SacredArt' print, script logo, diamond emblem), washed black wide-leg jeans, white low-top sneakers, CURREN black-dial / black-strap watch | PASSED |
| 02 | Off-white Zair pullover (grey reference replaced by product colour), light blue wide-leg baggy jeans, North Star beige gum-sole sneakers | PASSED — print partly covered by the phone arm as in the original pose |
| 03 | Royal blue shirt open over plain white tee, washed black wide-leg jeans, white low-top sneakers, OLEVS black-dial gold-marker bracelet watch | PASSED — sunglasses not worn (see below) |
| 04 | Maroon polo-collar sweatshirt with black collar / cuffs / waistband and 'S' emblem over plain white shirt (collar, cuffs, hem), WHITE pleated wide-leg trousers, white low-top sneakers, silver double dog-tag necklace | PASSED |
| 05 | Maroon cable-knit crew-neck sweater over plain white shirt (collar, cuffs, hem), light blue wide-leg jeans, white low-top sneakers, YAZOLE watch (black dial, brown strap) on the raised arm's wrist | PASSED WITH NOTE — ring hidden (hand in pocket); face reconstructed (not visible in the reference, head lowered) |
| 06 | Brown corduroy shirt-jacket open over plain white tee, light blue wide-leg jeans, white low-top sneakers, CURREN watch | PASSED |
| 07 | Teal/white large-plaid flannel shirt buttoned to the collar, WHITE pleated wide-leg trousers, white low-top sneakers, CURREN watch | PASSED WITH NOTE — no undershirt (no tee product in this look) |
| 08 | Black ribbed-knit half-zip with chest logo over white tee, light blue straight wide-leg jeans, white low-top sneakers, CURREN watch | PASSED — sunglasses not worn |
| 09 | Cream ribbed-knit half-zip over white tee, black baggy cargo pants, white low-top sneakers, CURREN watch | PASSED WITH NOTE — sunglasses not worn; thin silver pendant chain from the original photo retained (not a look-09 product) |
| 10 | Camel cable-knit sweater over plain white shirt (collar, cuffs), LIGHT GREY wide-leg sweatpants, cream gum-sole sneakers, silver double dog-tag necklace | PASSED — cap not worn (original hair kept); soft contact shadow under the shoes |
| 12 | Cream / light-coffee raglan tee with 'UNIQUE BY NATURE' print and fingerprint graphic, off-white wide-leg trousers, white low-top sneakers with black stripes and heel tab, thin silver chain | PASSED WITH NOTE — small 'SS-SENJI' / 'FASHION' sneaker lettering only approximate (tiny, not fully legible) |

**Accessories that are catalogued products but are not shown worn in the edited photos** (they remain in the library and on the product cards):
- Sunglasses `IMAGE-003-P05`, `IMAGE-008-P05`, `IMAGE-009-P06` — the original person does not wear them and the face is occupied by the phone.
- Khaki cap `IMAGE-010-P05` — the original head and hair are kept (no hat).
- Silver ring `IMAGE-005-P05` — hidden because that hand is in the pocket; the look-05 watch was placed on the wrist of the raised arm (bare in the reference).

## 6. Manifest files

* **`IMAGE-xxx/outfit-manifest.json`** (11 files) — reference image ID and photo; model image details (size, format, edit mode, locked base image, QC status, QC notes, 10-point QC checklist, raw file); every product record with product ID, name, category, retailer, product URL, selected variant/colour, report candidate + price, asset location (group or shared), per-image list (original, gallery WebP, thumbnail WebP, white PNG/WebP, cutout PNG/WebP, dimensions, bytes, source URL), excluded images with reasons, limitations, asset completion status.
* **`MASTER_ASSET_MANIFEST.json`** — all 11 batches, totals, folder conventions, shared-product registry, index of all 29 assets and 55 product records, model-image list, discarded-generation record, skipped `IMAGE-011` record.
* **`<asset dir>/asset.json`** (29 files) — per-asset technical metadata.

---

## 7. Human assistance / manual review

No product is missing a working URL and nothing was silently skipped. The following are **non-blocking** items where a human decision would improve the library:

1. **IMAGE-012-P04 (silver chain)** — retailer has no product-only photo and only 569–811 px resolution; one close-up failed the automatic cutout. A better source photo would upgrade this product.
2. **IMAGE-003-P06 (OLEVS watch)** — only one usable product photo after removing the other dial colours.
3. **IMAGE-003-P01 (royal blue shirt)** — 800 px maximum; a higher-resolution retailer image would help.
4. **IMAGE-007-P02** — the edited photo shows the white variant of the trousers listing (the report-verified candidate); if a black variant is preferred for that look, the Daraz listing offers Black and it can be collected as a second variant and the look re-edited.
5. **IMAGE-010-P03** — sweatpants are light grey (report variant) while the Pinterest reference shows black; the edited photo follows the product (grey). Confirm grey is intended for the lookbook.
6. **Accessories not worn** — sunglasses (looks 03, 08, 09) and the cap (look 10) are not worn in the edited photos because the original person does not wear them (face covered by the phone / hair kept); the look-05 ring is hidden in the pocket. If these must be visible on the model, the original pose would have to change, which the brief forbids.
7. **IMAGE-012-P01 / IMAGE-012-P03 / IMAGE-005-P06 / IMAGE-006-P05 / IMAGE-003-P06 / IMAGE-006-P01** — supplied alternatives with intentional colour differences (brown-sleeve raglan, white/black sneakers, brown-strap YAZOLE, black/gold OLEVS, brown denim jacket). They are reproduced as purchasable in the edited photos, as instructed.

---

## 8. Notes for the Next.js build

* Use `white/NN.png` (or `white/NN.webp`, 1200 px) for catalogue cards / clothing rail; `optimized/gallery/NN.webp` (≤1600 px) for the product page gallery; `optimized/thumbs/NN.webp` (≤800 px) for small thumbnails; `cutout/NN.webp` for transparent overlays.
* Model images: serve `-desktop.webp` on desktop and `-mobile.webp` on mobile; keep the PNG as the master/zoom source.
* Every product path is derivable from the manifests (`asset_dir` + relative file names); shared assets should be referenced through `shared-products/<ASSET-ID>/` so the CDN stores one copy.
* Total transfer weight for the full catalogue (gallery WebP 11.3 MB + thumbs 4.3 MB + white WebP 5.6 MB + model WebP 1.3 MB) is ≈ 22.5 MB; originals and PNG masters should be kept in object storage, not shipped to the browser.

---

## 9. Integrity

* `VANTA_PRODUCT_RESEARCH_VERIFIED_V3_HUMAN_UPDATED.html` — untouched (md5 `a03053fa0460ad814d40977e889ce02a`, 6,362,267 bytes, 24 Dec 15:38).
* V1/V2/V3 research reports, `outfit-shopping-guide.html` and the 12 reference photos `one.jpg … twelve.jpg` — untouched.
* Original retailer files in `original/` are byte-identical to the downloads (md5 recorded in `asset.json`).
* No video files were created.
* Outfit-model images: the 11 PNG/WebP files were replaced on 2026-12-27 by base-locked edits of the original person; the previous synthetic-model set is archived at `D:/Temp/old_model_v1` (not part of the deliverable). Raw edit outputs: `D:/Temp/edit_v2/raw/`; post-processing script: `D:/Temp/edit_v2/postprocess.py`.
