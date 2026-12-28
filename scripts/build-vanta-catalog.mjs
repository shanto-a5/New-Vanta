#!/usr/bin/env node
/**
 * VANTA — catalog generator.
 *
 * Reads the read-only production asset library in data/VANTA_PRODUCTION_ASSETS/
 * (MASTER_ASSET_MANIFEST.json + every outfit-manifest.json + every asset.json)
 * and writes a single typed-consumable catalog to data/vanta/catalog.generated.json.
 *
 * The library is the single source of truth. Nothing is invented here: every
 * title, price, retailer, URL, category, size list and image path is copied or
 * mechanically derived from the manifests.
 *
 * Usage: node scripts/build-vanta-catalog.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const LIBRARY = path.join(ROOT, "data", "VANTA_PRODUCTION_ASSETS");
const OUT_FILE = path.join(ROOT, "data", "vanta", "catalog.generated.json");

const PUBLIC_PREFIX = "/vanta";
const PRICE_CHECKED_ON = "2026-12-24";

const EXPECTED_LOOK_PRODUCT_COUNTS = [4, 3, 6, 5, 6, 5, 4, 5, 6, 6, 4];
const EXPECTED_UNIQUE_PRODUCTS = 29;
const EXPECTED_PURCHASABLE_RECORDS = 54;
const EXPECTED_SHARED_PRODUCTS = 12;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function decodeHtml(input) {
  if (typeof input !== "string") return "";
  const named = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    ndash: "–",
    mdash: "—",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
    hellip: "…",
  };
  return input
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (match, name) => {
      const key = name.toLowerCase();
      return key in named ? named[key] : match;
    });
}

/** Retailer page titles carry a trailing " | Daraz.com.bd" site suffix; drop it for display. */
function cleanTitle(rawTitle) {
  return decodeHtml(rawTitle)
    .replace(/\s*\|\s*Daraz\.com\.bd\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function shortRetailer(retailer) {
  return retailer
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\bBangladesh\b/g, "BD")
    .replace(/\s+/g, " ")
    .trim();
}

/** "৳1,150" -> 1150. Only used to add up the listed retailer prices in the bag. */
function parsePriceText(priceText) {
  const digits = String(priceText ?? "").replace(/[^\d.]/g, "");
  const value = Number(digits);
  return Number.isFinite(value) && digits.length > 0 ? value : null;
}

function verificationLabel(verification) {
  if (verification === "alternative") return "Alternative";
  if (verification === "partial") return "Similar";
  return null;
}

function cutoutKind(kind) {
  if (typeof kind === "string" && kind.toLowerCase().startsWith("garment")) return "garment";
  return "subject";
}

function naturalSortAssetIds(ids) {
  return [...ids].sort((a, b) => {
    const pa = a.match(/^IMAGE-(\d+)-P(\d+)$/);
    const pb = b.match(/^IMAGE-(\d+)-P(\d+)$/);
    if (!pa || !pb) return a.localeCompare(b);
    return Number(pa[1]) - Number(pb[1]) || Number(pa[2]) - Number(pb[2]);
  });
}

function publicUrl(assetDir, relativeFile) {
  return `${PUBLIC_PREFIX}/${toPosix(assetDir)}/${toPosix(relativeFile)}`;
}

function main() {
  if (!fs.existsSync(LIBRARY)) {
    throw new Error(`Asset library not found: ${LIBRARY}`);
  }

  const master = readJson(path.join(LIBRARY, "MASTER_ASSET_MANIFEST.json"));
  const batches = master.outfit_batches;

  // ---------------------------------------------------------------- looks
  const groupToLookId = new Map();
  const lookIdToGroup = new Map();
  const lookMeta = new Map();
  const lookRecords = new Map(); // lookId -> outfit-manifest products (incl. non-purchasable)
  const lookProductIds = new Map(); // lookId -> purchasable asset ids, in manifest order

  batches.forEach((group, index) => {
    const lookNumber = index + 1;
    const lookId = `look-${String(lookNumber).padStart(2, "0")}`;
    groupToLookId.set(group, lookId);
    lookIdToGroup.set(lookId, group);

    const groupDir = path.join(LIBRARY, group);
    const outfit = readJson(path.join(groupDir, "outfit-manifest.json"));
    if (outfit.reference_image_id !== group) {
      throw new Error(`Outfit manifest mismatch in ${group}: ${outfit.reference_image_id}`);
    }
    const model = outfit.model_image;
    // Fail loudly if a manifest points at a model file that is not in the library,
    // instead of silently emitting a URL that the browser will 404 (or that serves
    // a stale file left in public/vanta).
    for (const key of ["filename", "desktop_webp", "mobile_webp"]) {
      const rel = model?.[key];
      if (!rel) {
        throw new Error(`Outfit manifest ${group} is missing model_image.${key}`);
      }
      if (!fs.existsSync(path.join(groupDir, rel))) {
        throw new Error(
          `Model image missing for ${group}: ${rel} (referenced by ${group}/outfit-manifest.json model_image.${key})`
        );
      }
    }
    lookMeta.set(lookId, { lookNumber, group, outfit, model });
    lookRecords.set(lookId, outfit.products);
    lookProductIds.set(
      lookId,
      outfit.products.filter((p) => p.purchasable === true).map((p) => p.asset_location.asset_id)
    );
  });

  // ------------------------------------------------------------- products
  // Aggregate per-asset facts from every outfit record that uses the asset.
  const recordsByAsset = new Map();
  for (const group of batches) {
    const outfit = readJson(path.join(LIBRARY, group, "outfit-manifest.json"));
    for (const record of outfit.products) {
      if (!record.purchasable || !record.asset_location) continue;
      const assetId = record.asset_location.asset_id;
      if (!recordsByAsset.has(assetId)) recordsByAsset.set(assetId, []);
      recordsByAsset.get(assetId).push({ group, record });
    }
  }

  const assetIds = naturalSortAssetIds(Object.keys(master.assets_index));
  const products = assetIds.map((assetId) => {
    const indexEntry = master.assets_index[assetId];
    const asset = readJson(path.join(LIBRARY, indexEntry.asset_manifest));
    if (asset.asset_id !== assetId) {
      throw new Error(`asset.json id mismatch for ${assetId}: ${asset.asset_id}`);
    }
    const assetDir = asset.asset_dir;
    const usage = recordsByAsset.get(assetId) ?? [];
    if (usage.length === 0) {
      throw new Error(`No purchasable outfit record references asset ${assetId}`);
    }

    const firstRecord = usage[0].record;
    const category = firstRecord.category;

    // Verification: any non-verified record marks the canonical product.
    const statuses = usage.map((u) => u.record.record_status);
    const verification = statuses.includes("ALTERNATIVE")
      ? "alternative"
      : statuses.includes("PARTIAL")
        ? "partial"
        : "verified";

    // Looks this asset appears in, in look order (derived from used_by -> group -> look).
    const looks = [];
    for (const recordId of asset.used_by ?? []) {
      const m = String(recordId).match(/^(IMAGE-\d+)-P\d+$/);
      const lookId = m ? groupToLookId.get(m[1]) : undefined;
      if (lookId && !looks.includes(lookId)) looks.push(lookId);
    }
    looks.sort();

    // Sizes: only when the retailer listing actually exposes a Size option.
    const options = asset.selected_variant?.options ?? [];
    let sizes = null;
    for (const option of options) {
      if (Array.isArray(option) && typeof option[0] === "string" && option[0].toLowerCase() === "size") {
        const values = Array.isArray(option[1]) ? option[1].map(String) : [];
        if (values.length > 0) sizes = values;
      }
    }

    const files = asset.files ?? [];
    const heroWhiteRel = asset.hero_white;
    const heroFile =
      files.find((f) => f.white_png === heroWhiteRel) ??
      files.find((f) => f.white_webp && f.white_webp === heroWhiteRel.replace(/\.png$/i, ".webp")) ??
      files[0];

    const gallery = [];
    const thumbs = [];
    const catalogue = [];
    const cutouts = [];
    for (const file of files) {
      if (file.gallery_webp) gallery.push(publicUrl(assetDir, file.gallery_webp));
      if (file.thumb_webp) thumbs.push(publicUrl(assetDir, file.thumb_webp));
      if (file.white_webp) catalogue.push(publicUrl(assetDir, file.white_webp));
      if (file.cutout_webp) {
        cutouts.push({ src: publicUrl(assetDir, file.cutout_webp), kind: cutoutKind(file.cutout_kind) });
      }
    }

    const garmentCutout = cutouts.find((c) => c.kind === "garment") ?? null;
    const heroCutoutFile = heroFile?.cutout_webp ? publicUrl(assetDir, heroFile.cutout_webp) : null;

    const priceText = asset.report_price;
    const price = parsePriceText(priceText);
    if (price === null) throw new Error(`Unparseable price for ${assetId}: ${priceText}`);

    const title = cleanTitle(asset.page_title) || String(firstRecord.report_candidate ?? "").trim();
    if (!title) throw new Error(`Missing title for ${assetId}`);

    return {
      id: assetId,
      productCode: assetId,
      slug: assetId.toLowerCase(),
      title,
      rawPageTitle: asset.page_title,
      category,
      retailer: asset.retailer,
      retailerShort: shortRetailer(asset.retailer),
      productUrl: asset.url,
      price,
      currency: "BDT",
      priceText,
      priceCheckedOn: PRICE_CHECKED_ON,
      colourText: asset.report_colour ?? firstRecord.report_candidate_colour ?? "",
      verification,
      verificationLabel: verificationLabel(verification),
      sizes,
      looks,
      shared: Boolean(asset.shared),
      assetDir,
      images: {
        heroWhite: heroFile?.white_webp ? publicUrl(assetDir, heroFile.white_webp) : catalogue[0] ?? "",
        heroGallery: heroFile?.gallery_webp ? publicUrl(assetDir, heroFile.gallery_webp) : gallery[0] ?? "",
        heroThumb: heroFile?.thumb_webp ? publicUrl(assetDir, heroFile.thumb_webp) : thumbs[0] ?? "",
        heroCutout: heroCutoutFile,
        rail: garmentCutout ? garmentCutout.src : heroFile?.white_webp ? publicUrl(assetDir, heroFile.white_webp) : catalogue[0] ?? "",
        railKind: garmentCutout ? "garment" : "white",
        gallery,
        thumbs,
        catalogue,
        cutouts,
      },
    };
  });

  const productIds = new Set(products.map((p) => p.id));

  // ----------------------------------------------------------------- looks
  const looks = batches.map((group, index) => {
    const lookId = `look-${String(index + 1).padStart(2, "0")}`;
    const { outfit, model } = lookMeta.get(lookId);
    const productIdsInLook = lookProductIds.get(lookId);
    for (const id of productIdsInLook) {
      if (!productIds.has(id)) throw new Error(`Look ${lookId} references unknown asset ${id}`);
    }
    return {
      id: lookId,
      name: `LOOK ${String(index + 1).padStart(2, "0")}`,
      lookNumber: index + 1,
      sourceGroup: group,
      modelVideo: "",
      modelImage: publicUrl(group, model.desktop_webp),
      modelDesktop: publicUrl(group, model.desktop_webp),
      modelMobile: publicUrl(group, model.mobile_webp),
      modelMaster: `${group}/${toPosix(model.filename)}`,
      aspectRatio: "2/3",
      modelQcStatus: model.qc_status ?? "",
      referencePhoto: outfit.reference_photo ?? "",
      products: productIdsInLook,
      nonPurchasableRecords: outfit.non_purchasable_records ?? [],
    };
  });

  // ----------------------------------------------------------- collections
  const collections = [
    {
      id: "aw26",
      name: "AW26 EDIT",
      slug: "aw26",
      description: `Eleven looks styled from ${products.length} pieces sourced from independent retailers.`,
      bannerImage: looks[0].modelDesktop,
      products: products.map((p) => p.id),
      featured: true,
      season: "Autumn/Winter",
      year: 2026,
    },
  ];

  // ------------------------------------------------------------ validation
  const purchasableRecords = batches.reduce(
    (sum, group) => sum + (lookRecords.get(groupToLookId.get(group)) ?? []).filter((p) => p.purchasable).length,
    0
  );
  const nonPurchasableRecords = batches.flatMap((group) =>
    (lookRecords.get(groupToLookId.get(group)) ?? []).filter((p) => !p.purchasable).map((p) => p.product_id)
  );

  const problems = [];
  if (products.length !== EXPECTED_UNIQUE_PRODUCTS) {
    problems.push(`expected ${EXPECTED_UNIQUE_PRODUCTS} products, got ${products.length}`);
  }
  if (looks.length !== EXPECTED_LOOK_PRODUCT_COUNTS.length) {
    problems.push(`expected ${EXPECTED_LOOK_PRODUCT_COUNTS.length} looks, got ${looks.length}`);
  }
  if (purchasableRecords !== EXPECTED_PURCHASABLE_RECORDS) {
    problems.push(`expected ${EXPECTED_PURCHASABLE_RECORDS} purchasable records, got ${purchasableRecords}`);
  }
  if (products.filter((p) => p.shared).length !== EXPECTED_SHARED_PRODUCTS) {
    problems.push(`expected ${EXPECTED_SHARED_PRODUCTS} shared products, got ${products.filter((p) => p.shared).length}`);
  }
  looks.forEach((look, i) => {
    if (look.products.length !== EXPECTED_LOOK_PRODUCT_COUNTS[i]) {
      problems.push(`look ${look.id}: expected ${EXPECTED_LOOK_PRODUCT_COUNTS[i]} products, got ${look.products.length}`);
    }
    if (look.products.includes("IMAGE-001-P02")) {
      problems.push(`look ${look.id} contains non-purchasable IMAGE-001-P02`);
    }
  });
  if (nonPurchasableRecords.join(",") !== "IMAGE-001-P02") {
    problems.push(`unexpected non-purchasable records: ${nonPurchasableRecords.join(",")}`);
  }
  if (products.some((p) => p.images.gallery.length === 0 || p.images.thumbs.length === 0 || p.images.catalogue.length === 0)) {
    problems.push("a product has an empty image set");
  }
  if (problems.length > 0) {
    throw new Error(`Catalog validation failed:\n - ${problems.join("\n - ")}`);
  }

  const catalog = {
    $comment:
      "GENERATED by scripts/build-vanta-catalog.mjs from data/VANTA_PRODUCTION_ASSETS. Do not edit by hand.",
    generatedFrom: master.generated ?? null,
    priceCheckedOn: PRICE_CHECKED_ON,
    publicPrefix: PUBLIC_PREFIX,
    totals: {
      looks: looks.length,
      uniqueProducts: products.length,
      purchasableProductRecords: purchasableRecords,
      nonPurchasableRecords: nonPurchasableRecords.length,
      sharedProducts: products.filter((p) => p.shared).length,
    },
    skippedGroups: master.skipped_groups ?? [],
    products,
    looks,
    collections,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");

  const relOut = path.relative(ROOT, OUT_FILE);
  console.log(`Wrote ${relOut}`);
  console.log(
    `  products: ${products.length} (shared ${catalog.totals.sharedProducts}), looks: ${looks.length}, purchasable records: ${purchasableRecords}`
  );
  console.log(`  per-look product counts: ${looks.map((l) => l.products.length).join(", ")}`);
  console.log(
    `  verification: alternative=${products.filter((p) => p.verification === "alternative").length}, partial=${products.filter((p) => p.verification === "partial").length}, verified=${products.filter((p) => p.verification === "verified").length}`
  );
  console.log(`  products with sizes: ${products.filter((p) => p.sizes).map((p) => `${p.id}[${p.sizes.join("/")}]`).join(", ")}`);
}

main();
