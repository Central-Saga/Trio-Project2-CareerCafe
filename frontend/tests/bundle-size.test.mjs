import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const BUILD_DIR = path.join(ROOT, ".next");
const STATS_FILE = path.join(BUILD_DIR, "diagnostics", "route-bundle-stats.json");

/**
 * Target: max route First Load JS ≤ 200 KB gzip.
 * Matches Next.js "firstLoadUncompressedJsBytes" + gzip threshold from Audit 496 #332.
 */
describe("Bundle size — First Load JS per route (Audit 496 #332)", () => {
  it("route-bundle-stats.json exists after build", () => {
    expect(fs.existsSync(STATS_FILE)).toBe(true);
  });

  it("max route First Load JS ≤ 200 KB gzip", () => {
    if (!fs.existsSync(STATS_FILE)) {
      // Skip gracefully if build not run yet
      return;
    }

    const stats = JSON.parse(fs.readFileSync(STATS_FILE, "utf8"));

    const LIMIT_KB = 200;
    const LIMIT_BYTES = LIMIT_KB * 1024;

    const violations = [];

    for (const route of stats) {
      let gzipTotal = 0;
      for (const rel of route.firstLoadChunkPaths) {
        // `firstLoadChunkPaths` already contain the `.next/` prefix.
        const chunkPath = path.join(ROOT, rel);
        if (!fs.existsSync(chunkPath)) {
          // Chunk might not exist in all builds (e.g. dynamic routes)
          continue;
        }
        const data = fs.readFileSync(chunkPath);
        gzipTotal += zlib.gzipSync(data).length;
      }

      if (gzipTotal > LIMIT_BYTES) {
        violations.push(`${route.route}: ${(gzipTotal / 1024).toFixed(1)} KB gzip`);
      }
    }

    if (violations.length > 0) {
      throw new Error(
        `Bundle size exceeded ${LIMIT_KB} KB gzip on ${violations.length} route(s):\n${violations.join("\n")}`,
      );
    }

    // Log max for visibility
    const max = stats.reduce((acc, route) => {
      let gzipTotal = 0;
      for (const rel of route.firstLoadChunkPaths) {
        // `firstLoadChunkPaths` already contain the `.next/` prefix.
        const chunkPath = path.join(ROOT, rel);
        if (fs.existsSync(chunkPath)) {
          gzipTotal += zlib.gzipSync(fs.readFileSync(chunkPath)).length;
        }
      }
      return Math.max(acc, gzipTotal / 1024);
    }, 0);

    // eslint-disable-next-line no-console
    console.log(
      `[bundle-size] Max route First Load JS: ${max.toFixed(1)} KB gzip (limit: ${LIMIT_KB} KB)`,
    );
  });
});