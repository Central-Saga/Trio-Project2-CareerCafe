import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { scanSource } from "../lib/a11y-scan.mjs";

function rules(source) {
  return scanSource(source, "sample.tsx").map((f) => f.rule);
}

describe("A11y scanner rules", () => {
  test("detects button without accessible name", () => {
    assert.ok(rules("<button><Icon /></button>").includes("button-name"));
  });

  test("accepts button with aria-label", () => {
    assert.ok(!rules('<button aria-label="Close"><Icon /></button>').includes("button-name"));
  });

  test("accepts button with visible text", () => {
    assert.ok(!rules("<button>Simpan</button>").includes("button-name"));
  });

  test("detects form field without label binding", () => {
    assert.ok(rules('<input type="text" />').includes("form-field-label"));
  });

  test("accepts form field bound to label", () => {
    const source = '<label htmlFor="email">Email</label><input id="email" type="text" />';
    assert.ok(!rules(source).includes("form-field-label"));
  });

  test("detects img without alt", () => {
    assert.ok(rules('<img src="/a.png" />').includes("image-alt"));
  });

  test("detects main without id", () => {
    assert.ok(rules("<main>x</main>").includes("main-landmark"));
  });

  test("detects modal overlay without dialog role", () => {
    const source = '<div className="fixed inset-0 z-10"><div>isi</div></div>';
    assert.ok(rules(source).includes("dialog-role"));
  });

  test("accepts modal overlay with dialog role", () => {
    const source =
      '<div className="fixed inset-0 z-10" role="dialog" aria-modal="true"><div>isi</div></div>';
    assert.ok(!rules(source).includes("dialog-role"));
  });

  test("backdrop button overlay is not treated as dialog", () => {
    const source = '<button aria-label="Close" className="fixed inset-0" />';
    assert.ok(!rules(source).includes("dialog-role"));
  });

  test("detects clickable div without role", () => {
    assert.ok(rules("<div onClick={fn}>x</div>").includes("interactive-role"));
  });

  test("accepts clickable div with role", () => {
    assert.ok(!rules('<div role="button" tabIndex={0} onClick={fn}>x</div>').includes("interactive-role"));
  });

  test("detects low contrast text utilities", () => {
    assert.ok(rules('<p className="text-gray-400">x</p>').includes("color-contrast"));
  });

  test("ignores placeholder variants of contrast utilities", () => {
    assert.ok(!rules('<input className="placeholder:text-gray-400" />').includes("color-contrast"));
  });
});
