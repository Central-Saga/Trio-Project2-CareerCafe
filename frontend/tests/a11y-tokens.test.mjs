import { describe, it, expect } from "vitest";
import {
  a11yTokens,
  contrastRatio,
  luminance,
  verifyContrast,
} from "../lib/a11y-tokens.mjs";

describe("WCAG contrast tokens", () => {
  it("every text token meets AA on white and off-white", () => {
    const results = verifyContrast();
    const failures = results.filter((r) => !r.pass);

    expect(failures).toEqual([]);
  });

  it("brand dark is readable as link and button text", () => {
    const ratio = contrastRatio(a11yTokens.brand.dark, "#FFFFFF");
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("white text on brand button passes AA", () => {
    const ratio = contrastRatio("#FFFFFF", a11yTokens.brand.dark);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("error text passes AA on error background", () => {
    const ratio = contrastRatio(a11yTokens.text.error, a11yTokens.bg.error);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("secondary text passes AA on off-white background", () => {
    const ratio = contrastRatio(a11yTokens.text.secondary, a11yTokens.bg.offWhite);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("luminance returns 0 for black and 1 for white", () => {
    expect(luminance("#000000")).toBe(0);
    expect(Math.abs(luminance("#FFFFFF") - 1)).toBeLessThan(0.0001);
  });

  it("contrast ratio is symmetric", () => {
    const a = contrastRatio("#1E3F20", "#FFFFFF");
    const b = contrastRatio("#FFFFFF", "#1E3F20");
    expect(Math.abs(a - b)).toBeLessThan(0.0001);
  });
});
