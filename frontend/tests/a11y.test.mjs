import { test, describe, after } from "node:test";
import assert from "node:assert/strict";
import { scanDirectory } from "../lib/a11y-scan.mjs";

const ROOT = "app";

describe("Accessibility static scan", () => {
  let findings = [];

  after(() => {
    if (findings.length > 0) {
      console.error("\nAccessibility violations found:");
      for (const f of findings) {
        console.error(`  [${f.rule}] ${f.message}`);
      }
    }
    assert.strictEqual(findings.length, 0, `${findings.length} violations`);
  });

  test("app sources pass a11y checks", () => {
    findings = scanDirectory(ROOT);
    assert.strictEqual(findings.length, 0, `${findings.length} violations`);
  });
});
