import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readTsconfig() {
  const raw = readFileSync(path.join(root, "tsconfig.json"), "utf8");
  return JSON.parse(raw);
}

describe("tsconfig strict", () => {
  it("tsconfig compilerOptions.strict is true", () => {
    const config = readTsconfig();
    expect(config.compilerOptions.strict).toBe(true);
  });

  it("tsconfig has noEmit enabled", () => {
    const config = readTsconfig();
    expect(config.compilerOptions.noEmit).toBe(true);
  });
});
