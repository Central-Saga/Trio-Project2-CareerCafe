import { describe, it, expect } from "vitest";
import {
  getRedirectPath,
  normalizeRole,
  parseCookie,
  resolveApiBaseUrl,
  resolveApiOrigin,
} from "../lib/api-config.mjs";

describe("api-config", () => {
  it("resolveApiBaseUrl falls back to default when value empty", () => {
    expect(resolveApiBaseUrl(undefined)).toBe("http://localhost:8000/api/v1");
    expect(resolveApiBaseUrl("")).toBe("http://localhost:8000/api/v1");
    expect(resolveApiBaseUrl("   ")).toBe("http://localhost:8000/api/v1");
  });

  it("resolveApiBaseUrl trims whitespace and trailing slashes", () => {
    expect(resolveApiBaseUrl("  http://127.0.0.1:8000/api/v1//  ")).toBe(
      "http://127.0.0.1:8000/api/v1",
    );
  });

  it("resolveApiOrigin strips api suffix", () => {
    expect(resolveApiOrigin("http://localhost:8000/api/v1")).toBe(
      "http://localhost:8000",
    );
    expect(resolveApiOrigin("http://localhost:8000/api")).toBe(
      "http://localhost:8000",
    );
    expect(resolveApiOrigin("http://localhost:8000")).toBe(
      "http://localhost:8000",
    );
  });

  it("parseCookie reads value by name", () => {
    const header = "XSRF-TOKEN=abc%3D123; other=1";
    expect(parseCookie(header, "XSRF-TOKEN")).toBe("abc=123");
    expect(parseCookie(header, "other")).toBe("1");
  });

  it("parseCookie returns empty string when cookie missing", () => {
    expect(parseCookie("a=1; b=2", "XSRF-TOKEN")).toBe("");
  });

  it("parseCookie keeps raw value when decode fails", () => {
    expect(parseCookie("bad=%E0%A4%A", "bad")).toBe("%E0%A4%A");
  });

  it("normalizeRole lowercases and defaults to mentee", () => {
    expect(normalizeRole("Admin")).toBe("admin");
    expect(normalizeRole(undefined)).toBe("mentee");
  });

  it("getRedirectPath maps role to dashboard", () => {
    expect(getRedirectPath("admin")).toBe("/admin/dashboard");
    expect(getRedirectPath("MENTOR")).toBe("/mentor/dashboard");
    expect(getRedirectPath("mentee")).toBe("/");
    expect(getRedirectPath("unknown")).toBe("/");
  });
});
