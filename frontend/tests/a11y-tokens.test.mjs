import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  a11yTokens,
  contrastRatio,
  luminance,
  verifyContrast,
} from "../lib/a11y-tokens.mjs";

describe("WCAG contrast tokens", () => {
  test("every text token meets AA on white and off-white", () => {
    const results = verifyContrast();
    const failures = results.filter((r) => !r.pass);

    assert.deepStrictEqual(
      failures,
      [],
      `Token gagal kontras: ${failures
        .map((f) => `${f.name}=${f.ratio}:1 (min ${f.required})`)
        .join(", ")}`,
    );
  });

  test("brand dark is readable as link and button text", () => {
    const ratio = contrastRatio(a11yTokens.brand.dark, "#FFFFFF");
    assert.ok(ratio >= 4.5, `harus >= 4.5, dapat ${ratio}`);
  });

  test("white text on brand button passes AA", () => {
    const ratio = contrastRatio("#FFFFFF", a11yTokens.brand.dark);
    assert.ok(ratio >= 4.5, `harus >= 4.5, dapat ${ratio}`);
  });

  test("secondary text passes AA on off-white background", () => {
    const ratio = contrastRatio(a11yTokens.text.secondary, a11yTokens.bg.offWhite);
    assert.ok(ratio >= 4.5, `harus >= 4.5, dapat ${ratio}`);
  });

  test("luminance returns 0 for black and 1 for white", () => {
    assert.strictEqual(luminance("#000000"), 0);
    assert.ok(Math.abs(luminance("#FFFFFF") - 1) < 0.0001);
  });

  test("contrast ratio is symmetric", () => {
    const a = contrastRatio("#1E3F20", "#FFFFFF");
    const b = contrastRatio("#FFFFFF", "#1E3F20");
    assert.ok(Math.abs(a - b) < 0.0001);
  });
});
