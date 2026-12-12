#!/usr/bin/env node
/**
 * Write high-quality WebP siblings next to JPEG/PNG photos in public/.
 * Originals stay as fallbacks. Quality 85 is meant to match the source, not look softer.
 */
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const SKIP_DIRS = new Set(["icons"]);
const QUALITY = 85;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        files.push(...(await walk(full)));
      }
      continue;
    }

    if (/\.(jpe?g|png)$/i.test(entry.name) && entry.name !== "favicon.ico") {
      files.push(full);
    }
  }

  return files;
}

async function convert(file) {
  const out = file.replace(/\.(jpe?g|png)$/i, ".webp");
  const relative = path.relative(ROOT, file);
  const image = sharp(file);
  const meta = await image.metadata();
  let pipeline = image.rotate();

  if (relative === "logo.png") {
    pipeline = pipeline.resize(512, 512, { fit: "inside", withoutEnlargement: true });
  }

  await pipeline
    .webp({ quality: QUALITY, effort: 6, smartSubsample: true, alphaQuality: 100 })
    .toFile(out);

  const before = (await stat(file)).size;
  const after = (await stat(out)).size;
  return { relative, width: meta.width, height: meta.height, before, after };
}

const files = await walk(ROOT);
let saved = 0;

for (const file of files) {
  const result = await convert(file);
  saved += Math.max(0, result.before - result.after);
  const pct = Math.round((result.after / result.before) * 100);
  console.log(
    `${result.relative} ${result.width}x${result.height} ${(result.before / 1024).toFixed(0)}k → ${(result.after / 1024).toFixed(0)}k (${pct}%)`,
  );
}

console.log(`\nWrote ${files.length} WebP files. Typical payload ${Math.round(saved / 1024)}k smaller if WebP is used.`);
