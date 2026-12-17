#!/usr/bin/env node
/**
 * Bundle analyzer for Audit 496 #332.
 *
 * Reports:
 *  - total gzip size of every JS chunk shipped in `.next/static/chunks`
 *  - per-route First Load JS gzip (from Next.js `route-bundle-stats.json`)
 *
 * Fails when any route exceeds the 200 KB gzip budget.
 *
 * Usage: node scripts/analyze-bundle.mjs
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD_DIR = path.join(ROOT, ".next");
const CHUNKS_DIR = path.join(BUILD_DIR, "static", "chunks");
const STATS_FILE = path.join(BUILD_DIR, "diagnostics", "route-bundle-stats.json");

const LIMIT_KB = 200;

function walk(dir) {
  const entries = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      entries.push(...walk(full));
    } else {
      entries.push(full);
    }
  }

  return entries;
}

function gzipSize(file) {
  return zlib.gzipSync(fs.readFileSync(file)).length;
}

if (!fs.existsSync(CHUNKS_DIR)) {
  console.error(
    "Build output missing. Run `npm run build` before `node scripts/analyze-bundle.mjs`.",
  );
  process.exit(1);
}

const jsChunks = walk(CHUNKS_DIR).filter((file) => file.endsWith(".js"));
const totalGzip = jsChunks.reduce((sum, file) => sum + gzipSize(file), 0);

console.log(
  `Total JS chunks: ${jsChunks.length} files, ${(totalGzip / 1024).toFixed(1)} KB gzip`,
);

let failed = false;

if (fs.existsSync(STATS_FILE)) {
  const stats = JSON.parse(fs.readFileSync(STATS_FILE, "utf8"));
  const rows = [];

  for (const route of stats) {
    let gzipTotal = 0;

    for (const relative of route.firstLoadChunkPaths) {
      // `firstLoadChunkPaths` already contain the `.next/` prefix.
      const chunk = path.join(ROOT, relative);

      if (fs.existsSync(chunk)) {
        gzipTotal += gzipSize(chunk);
      }
    }

    rows.push({ route: route.route, gzipTotal });
  }

  rows.sort((a, b) => b.gzipTotal - a.gzipTotal);

  console.log(`\nFirst Load JS per route (limit ${LIMIT_KB} KB gzip):`);

  for (const row of rows) {
    const kib = row.gzipTotal / 1024;
    const status = kib <= LIMIT_KB ? "OK  " : "FAIL";

    console.log(`  ${status} ${kib.toFixed(1).padStart(6)} KB  ${row.route}`);
  }

  const max = rows[0];

  console.log(
    `\nMax route First Load JS: ${(max.gzipTotal / 1024).toFixed(1)} KB gzip (${max.route})`,
  );

  if (max.gzipTotal > LIMIT_KB * 1024) {
    failed = true;
    console.error(`\nBundle budget exceeded: max ${(max.gzipTotal / 1024).toFixed(1)} KB gzip > ${LIMIT_KB} KB gzip.`);
  }
} else {
  console.warn(
    `\n${path.relative(ROOT, STATS_FILE)} missing — skipping per-route First Load JS report.`,
  );
}

process.exit(failed ? 1 : 0);
