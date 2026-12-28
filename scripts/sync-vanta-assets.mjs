#!/usr/bin/env node
/**
 * VANTA — asset sync (Option A from the integration brief).
 *
 * Copies ONLY the browser-bound WebP derivatives out of the read-only master
 * library (data/VANTA_PRODUCTION_ASSETS/) into public/vanta/, preserving the
 * library's relative paths so catalog URLs (/vanta/<asset_dir>/white/01.webp)
 * resolve directly.
 *
 * Copied:
 *   <asset>/optimized/gallery/*.webp
 *   <asset>/optimized/thumbs/*.webp
 *   <asset>/white/*.webp
 *   <asset>/cutout/*.webp
 *   IMAGE-xxx/outfit-model/*-desktop.webp and *-mobile.webp
 *
 * Never copied: original/, *.png, asset.json, manifests, Pinterest references.
 *
 * The master library is never modified. public/vanta/ is a generated mirror
 * and is wiped before each run.
 *
 * Usage: node scripts/sync-vanta-assets.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const LIBRARY = path.join(ROOT, "data", "VANTA_PRODUCTION_ASSETS");
const TARGET = path.join(ROOT, "public", "vanta");

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function copyFile(sourceAbs, relPath) {
  const destAbs = path.join(TARGET, relPath);
  if (!fs.existsSync(sourceAbs)) {
    throw new Error(`Source file missing: ${sourceAbs}`);
  }
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  fs.copyFileSync(sourceAbs, destAbs);
  return fs.statSync(destAbs).size;
}

function main() {
  if (!fs.existsSync(LIBRARY)) {
    throw new Error(`Asset library not found: ${LIBRARY}`);
  }
  const master = readJson(path.join(LIBRARY, "MASTER_ASSET_MANIFEST.json"));

  // ------------------------------------------------------------ plan
  // Resolve and verify EVERY source file before touching public/vanta, so a
  // stale manifest can never leave the mirror wiped and half-copied.
  const plan = [];
  const problems = [];

  for (const [assetId, info] of Object.entries(master.assets_index)) {
    const asset = readJson(path.join(LIBRARY, info.asset_manifest));
    const assetDir = asset.asset_dir;
    for (const file of asset.files ?? []) {
      const candidates = [file.gallery_webp, file.thumb_webp, file.white_webp, file.cutout_webp];
      for (const rel of candidates) {
        if (!rel) continue;
        if (!rel.endsWith(".webp")) throw new Error(`Refusing to copy non-WebP ${assetId}: ${rel}`);
        const relPath = path.join(assetDir, rel);
        const sourceAbs = path.join(LIBRARY, relPath);
        if (!fs.existsSync(sourceAbs)) problems.push(`  [${assetId}] missing ${relPath}`);
        plan.push({ sourceAbs, relPath });
      }
    }
  }

  for (const group of master.outfit_batches) {
    const outfit = readJson(path.join(LIBRARY, group, "outfit-manifest.json"));
    const model = outfit.model_image;
    for (const rel of [model.desktop_webp, model.mobile_webp]) {
      if (!rel) {
        problems.push(`  [${group}] outfit-manifest.json model_image is missing desktop_webp/mobile_webp`);
        continue;
      }
      if (!rel.endsWith(".webp")) throw new Error(`Refusing to copy non-WebP model image ${group}: ${rel}`);
      const relPath = path.join(group, rel);
      const sourceAbs = path.join(LIBRARY, relPath);
      if (!fs.existsSync(sourceAbs)) problems.push(`  [${group}] missing model image ${relPath}`);
      plan.push({ sourceAbs, relPath });
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `Sync aborted BEFORE modifying public/vanta — ${problems.length} source file(s) missing:\n` +
        `${problems.join("\n")}\n` +
        "Fix the manifests / library first (see HUMAN_ACTION_REQUIRED.md). public/vanta was left untouched."
    );
  }

  // Wipe the generated mirror so removed files never linger.
  fs.rmSync(TARGET, { recursive: true, force: true });
  fs.mkdirSync(TARGET, { recursive: true });

  let copied = 0;
  let bytes = 0;
  for (const { sourceAbs, relPath } of plan) {
    bytes += copyFile(sourceAbs, relPath);
    copied += 1;
  }

  // ------------------------------------------------------------ verify
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const abs = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(abs) : [abs];
    });
  const files = walk(TARGET);
  const forbidden = files.filter((f) => {
    const rel = path.relative(TARGET, f).split(path.sep).join("/");
    return (
      rel.endsWith(".png") ||
      rel.startsWith("original/") ||
      rel.includes("/original/") ||
      rel.endsWith(".json") ||
      rel.endsWith(".md")
    );
  });
  if (forbidden.length > 0) {
    throw new Error(`Forbidden files copied into public/vanta:\n${forbidden.join("\n")}`);
  }

  const mb = (bytes / (1024 * 1024)).toFixed(2);
  console.log(`Synced ${copied} WebP files (${mb} MB) -> ${path.relative(ROOT, TARGET)}`);
  console.log(`  files on disk: ${files.length}`);
}

main();
