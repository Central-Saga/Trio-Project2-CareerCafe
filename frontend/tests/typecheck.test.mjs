import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const FRONTEND_DIR = path.dirname(fileURLToPath(import.meta.url)) + "/../";

describe("TypeScript strict check", () => {
  it("tsc --noEmit exits with code 0 (clean typecheck)", () => {
    const result = spawnSync(
      "node",
      [
        "node_modules/typescript/bin/tsc",
        "--noEmit",
        "--incremental",
        "false",
      ],
      {
        cwd: FRONTEND_DIR,
        encoding: "utf8",
        timeout: 120000,
      },
    );

    expect(result.status, `tsc --noEmit failed:\n${result.stdout}\n${result.stderr}`).toBe(0);
    expect(result.stdout.trim()).toBe("");
    expect(result.stderr.trim()).toBe("");
  }, 120000);
});
