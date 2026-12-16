import { describe, expect, it } from "vitest";
import {
  extractMessage,
  flattenFieldErrors,
  getFieldError,
  hasValidationErrors,
  normalizeFieldErrors,
  submitForm,
} from "@/lib/form-errors";

describe("normalizeFieldErrors", () => {
  it("returns empty map for non-object payload", () => {
    expect(normalizeFieldErrors(null)).toEqual({});
    expect(normalizeFieldErrors(undefined)).toEqual({});
    expect(normalizeFieldErrors("oops")).toEqual({});
    expect(normalizeFieldErrors(42)).toEqual({});
  });

  it("returns empty map when payload has no errors key", () => {
    expect(normalizeFieldErrors({ success: false, message: "Gagal" })).toEqual(
      {},
    );
  });

  it("returns empty map when errors is not an object", () => {
    expect(normalizeFieldErrors({ errors: "invalid" })).toEqual({});
    expect(normalizeFieldErrors({ errors: null })).toEqual({});
  });

  it("normalizes array error values", () => {
    expect(
      normalizeFieldErrors({ errors: { email: ["Email invalid."] } }),
    ).toEqual({ email: ["Email invalid."] });
  });

  it("normalizes string error values into arrays", () => {
    expect(normalizeFieldErrors({ errors: { email: "Email invalid." } })).toEqual(
      { email: ["Email invalid."] },
    );
  });

  it("drops non-string values inside arrays", () => {
    expect(
      normalizeFieldErrors({ errors: { email: ["ok", 5, null] } }),
    ).toEqual({ email: ["ok"] });
  });
});

describe("getFieldError", () => {
  it("returns first message for exact field match", () => {
    const errors = { email: ["Email invalid.", "Email required."] };

    expect(getFieldError(errors, "email")).toBe("Email invalid.");
  });

  it("returns undefined for unknown field", () => {
    expect(getFieldError({ email: ["x"] }, "password")).toBeUndefined();
  });

  it("matches nested suffix keys", () => {
    const errors = { "availabilities.0.start_time": ["Start required."] };

    expect(getFieldError(errors, "start_time")).toBe("Start required.");
  });

  it("matches nested prefix keys", () => {
    const errors = { "documents.0": ["Dokumen wajib diunggah."] };

    expect(getFieldError(errors, "documents")).toBe(
      "Dokumen wajib diunggah.",
    );
  });

  it("skips empty message arrays", () => {
    expect(getFieldError({ email: [] }, "email")).toBeUndefined();
  });
});

describe("flattenFieldErrors", () => {
  it("flattens all messages", () => {
    expect(
      flattenFieldErrors({ email: ["a"], password: ["b", "c"] }),
    ).toEqual(["a", "b", "c"]);
  });

  it("returns empty array for empty map", () => {
    expect(flattenFieldErrors({})).toEqual([]);
  });
});

describe("hasValidationErrors", () => {
  it("detects validation errors", () => {
    expect(hasValidationErrors({ errors: { email: ["x"] } })).toBe(true);
  });

  it("returns false when no field errors", () => {
    expect(hasValidationErrors({ message: "Gagal" })).toBe(false);
  });
});

describe("extractMessage", () => {
  it("returns message field", () => {
    expect(extractMessage({ message: "Validasi gagal." })).toBe(
      "Validasi gagal.",
    );
  });

  it("falls back to first field error", () => {
    expect(
      extractMessage({ errors: { email: ["Email invalid."] } }),
    ).toBe("Email invalid.");
  });

  it("returns fallback for invalid payload", () => {
    expect(extractMessage(null, "fallback")).toBe("fallback");
  });
});

describe("submitForm", () => {
  it("returns success result for ok response", async () => {
    const response = new Response(
      JSON.stringify({ success: true, message: "OK", data: { id: 1 } }),
      { status: 200 },
    );

    const result = await submitForm<{ id: number }>(async () => response);

    expect(result.success).toBe(true);
    expect(result.status).toBe(200);
    expect(result.fieldErrors).toEqual({});
    expect(result.data).toEqual({ id: 1 });
  });

  it("returns field errors for 422 response", async () => {
    const response = new Response(
      JSON.stringify({
        success: false,
        message: "Validasi gagal.",
        errors: { email: ["Email invalid."] },
      }),
      { status: 422 },
    );

    const result = await submitForm(async () => response);

    expect(result.success).toBe(false);
    expect(result.status).toBe(422);
    expect(result.fieldErrors).toEqual({ email: ["Email invalid."] });
  });

  it("handles response without json body", async () => {
    const response = new Response("", { status: 500 });

    const result = await submitForm(async () => response);

    expect(result.success).toBe(false);
    expect(result.status).toBe(500);
    expect(result.fieldErrors).toEqual({});
  });
});
