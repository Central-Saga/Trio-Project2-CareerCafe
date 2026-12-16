import { describe, it, expect, afterAll } from "vitest";
import { scanDirectory } from "../lib/a11y-scan.mjs";

const ROOT = "app";

let findings = [];

describe("Accessibility static scan", () => {
  afterAll(() => {
    if (findings.length > 0) {
      console.error("\nAccessibility violations found:");
      for (const f of findings) {
        console.error(`  [${f.rule}] ${f.message}`);
      }
    }
    expect(findings.length).toBe(0);
  });

  it("app sources pass a11y checks", () => {
    findings = scanDirectory(ROOT);
    expect(findings.length).toBe(0);
  });
});
