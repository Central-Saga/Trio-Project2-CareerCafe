/**
 * Normalisasi error validasi Laravel 422 ke map field -> string[]
 * Laravel mengembalikan:
 * {
 *   success: false,
 *   message: "Validasi gagal.",
 *   errors: { "field_name": ["pesan 1", "pesan 2"] }
 * }
 * Mendukung nested keys: "availabilities.0.start_time" dst.
 */
export function normalizeFieldErrors(payload: unknown): Record<string, string[]> {
  if (!payload || typeof payload !== "object") {
    return {};
  }

  const obj = payload as Record<string, unknown>;
  const errors = obj.errors;

  if (!errors || typeof errors !== "object") {
    return {};
  }

  const result: Record<string, string[]> = {};

  for (const [key, value] of Object.entries(errors)) {
    if (Array.isArray(value)) {
      result[key] = value.filter((v): v is string => typeof v === "string");
    } else if (typeof value === "string") {
      result[key] = [value];
    }
  }

  return result;
}

/**
 * Ambil pesan error pertama untuk field tertentu.
 * Mendukung:
 * - exact match: "email"
 * - nested suffix: "availabilities.0.start_time" -> "start_time"
 * - nested prefix: "documents.0" -> "documents"
 */
export function getFieldError(
  fieldErrors: Record<string, string[]>,
  fieldName: string
): string | undefined {
  if (fieldErrors[fieldName]?.[0]) {
    return fieldErrors[fieldName][0];
  }

  const suffix = `.${fieldName}`;
  const prefix = `${fieldName}.`;

  for (const [key, messages] of Object.entries(fieldErrors)) {
    if (messages.length === 0) {
      continue;
    }

    if (key.endsWith(suffix) || key.startsWith(prefix)) {
      return messages[0];
    }
  }

  return undefined;
}

/**
 * Ambil flat array semua pesan error (untuk fallback global message).
 */
export function flattenFieldErrors(fieldErrors: Record<string, string[]>): string[] {
  return Object.values(fieldErrors).flat();
}

/**
 * Cek apakah payload mengandung error validasi (422).
 */
export function hasValidationErrors(payload: unknown): boolean {
  const fieldErrors = normalizeFieldErrors(payload);
  return Object.keys(fieldErrors).length > 0;
}

/**
 * Tipe status submit form.
 */
export type FormSubmitStatus = "idle" | "loading" | "success" | "error";

/**
 * Tipe hasil submit form.
 */
export type FormSubmitResult<T = unknown> = {
  success: boolean;
  data?: T;
  message?: string;
  fieldErrors: Record<string, string[]>;
  status: number;
};

/**
 * Wrapper fetch standar yang mengekstrak fieldErrors.
 */
export async function submitForm<T>(
  fetchFn: () => Promise<Response>
): Promise<FormSubmitResult<T>> {
  const response = await fetchFn();
  const payload = (await response.json().catch(() => null)) as
    | Record<string, unknown>
    | null;

  const fieldErrors = normalizeFieldErrors(payload);

  if (!response.ok) {
    return {
      success: false,
      message: (payload?.message as string) ?? "Request failed",
      fieldErrors,
      status: response.status,
    };
  }

  return {
    success: true,
    data: payload?.data as T,
    message: (payload?.message as string) ?? "Success",
    fieldErrors: {},
    status: response.status,
  };
}

/**
 * Ekstrak pesan utama dari payload response.
 */
export function extractMessage(
  payload: unknown,
  fallback = "Request failed"
): string {
  if (!payload || typeof payload !== "object") return fallback;
  const obj = payload as Record<string, unknown>;
  if (typeof obj.message === "string") return obj.message;
  const fieldErrors = normalizeFieldErrors(payload);
  const flat = flattenFieldErrors(fieldErrors);
  return flat[0] ?? fallback;
}