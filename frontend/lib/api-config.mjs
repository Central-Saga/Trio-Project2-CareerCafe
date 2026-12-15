const DEFAULT_API_URL = "http://localhost:8000/api/v1";

/**
 * Normalize a raw API base URL string from env.
 * - Trim whitespace
 * - Remove trailing slashes
 * - Fall back to default if empty/undefined
 */
export function resolveApiBaseUrl(raw) {
  if (!raw || !raw.trim()) {
    return DEFAULT_API_URL;
  }
  return raw.trim().replace(/\/+$/, "");
}

/**
 * Derive the API origin (scheme + host + port) from a base URL.
 * e.g., "http://localhost:8000/api/v1" -> "http://localhost:8000"
 */
export function resolveApiOrigin(baseUrl) {
  return baseUrl.replace(/\/api(?:\/.*)?$/i, "");
}

/**
 * Extract a cookie value by name from a Cookie header string.
 */
export function parseCookie(cookieString, name) {
  const prefix = `${name}=`;
  const cookie = cookieString
    .split("; ")
    .find((c) => c.startsWith(prefix));
  if (!cookie) return "";
  const encoded = cookie.slice(prefix.length);
  try {
    return decodeURIComponent(encoded);
  } catch {
    return encoded;
  }
}

/**
 * Normalize user role string to lowercase.
 */
export function normalizeRole(role) {
  return String(role ?? "mentee").toLowerCase();
}

/**
 * Determine redirect path based on role.
 */
export function getRedirectPath(role) {
  switch (normalizeRole(role)) {
    case "admin":
      return "/admin/dashboard";
    case "mentor":
      return "/mentor/dashboard";
    default:
      return "/";
  }
}
