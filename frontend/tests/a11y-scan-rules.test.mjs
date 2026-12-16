import { describe, it, expect } from "vitest";
import { scanSource } from "../lib/a11y-scan.mjs";

function rules(source) {
  return scanSource(source, "sample.tsx").map((f) => f.rule);
}

describe("A11y scanner rules", () => {
  it("detects button without accessible name", () => {
    expect(rules("<button><Icon /></button>")).toContain("button-name");
  });

  it("accepts button with aria-label", () => {
    expect(rules('<button aria-label="Close"><Icon /></button>')).not.toContain(
      "button-name",
    );
  });

  it("accepts button with visible text", () => {
    expect(rules("<button>Simpan</button>")).not.toContain("button-name");
  });

  it("detects form field without label binding", () => {
    expect(rules('<input type="text" />')).toContain("form-field-label");
  });

  it("accepts form field bound to label", () => {
    const source =
      '<label htmlFor="email">Email</label><input id="email" type="text" />';
    expect(rules(source)).not.toContain("form-field-label");
  });

  it("detects img without alt", () => {
    expect(rules('<img src="/a.png" />')).toContain("image-alt");
  });

  it("detects main without id", () => {
    expect(rules("<main>x</main>")).toContain("main-landmark");
  });

  it("detects modal overlay without dialog role", () => {
    const source = '<div className="fixed inset-0 z-10"><div>isi</div></div>';
    expect(rules(source)).toContain("dialog-role");
  });

  it("accepts modal overlay with dialog role", () => {
    const source =
      '<div className="fixed inset-0 z-10" role="dialog" aria-modal="true"><div>isi</div></div>';
    expect(rules(source)).not.toContain("dialog-role");
  });

  it("backdrop button overlay is not treated as dialog", () => {
    const source = '<button aria-label="Close" className="fixed inset-0" />';
    expect(rules(source)).not.toContain("dialog-role");
  });

  it("detects clickable div without role", () => {
    expect(rules("<div onClick={fn}>x</div>")).toContain("interactive-role");
  });

  it("accepts clickable div with role", () => {
    expect(
      rules('<div role="button" tabIndex={0} onClick={fn}>x</div>'),
    ).not.toContain("interactive-role");
  });

  it("detects low contrast text utilities", () => {
    expect(rules('<p className="text-gray-400">x</p>')).toContain("color-contrast");
  });

  it("ignores placeholder variants of contrast utilities", () => {
    expect(rules('<input className="placeholder:text-gray-400" />')).not.toContain(
      "color-contrast",
    );
  });
});
