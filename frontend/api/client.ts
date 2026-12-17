import {
  parseCookie,
  resolveApiBaseUrl,
  resolveApiOrigin,
} from "@/lib/api-config.mjs";
import type { z } from "zod";

export const API_BASE_URL = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);
export const API_ORIGIN = resolveApiOrigin(API_BASE_URL);

const AUTH_STORAGE_KEYS = [
  "user_name",
  "user_role",
  "user_email",
  "profile_image",
  "cover_image",
];
const AUTH_TOKEN_KEY = "api_token";
const CACHE_TTL_MS = 30_000;

type CachedResponse = {
  body: ArrayBuffer;
  headers: Headers;
  status: number;
  statusText: string;
  storedAt: number;
};

const responseCache = new Map<string, CachedResponse>();

function getCookie(name: string): string {
  if (typeof document === "undefined") {
    return "";
  }

  return parseCookie(document.cookie, name);
}

function getAuthToken(): string {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(AUTH_TOKEN_KEY) ?? "";
}

function clearStoredAuthentication(): void {
  if (typeof window === "undefined") {
    return;
  }

  for (const key of AUTH_STORAGE_KEYS) {
    window.localStorage.removeItem(key);
  }

  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  responseCache.clear();
}

async function ensureCsrfCookie(): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  const response = await fetch(`${API_ORIGIN}/sanctum/csrf-cookie`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Unable to initialize CSRF protection (${response.status}).`);
  }
}

function cacheKey(input: RequestInfo | URL): string {
  if (typeof input === "string") {
    return input;
  }

  if (input instanceof URL) {
    return input.toString();
  }

  return input.url;
}

function cachedResponse(key: string): Response | null {
  const cached = responseCache.get(key);

  if (!cached) {
    return null;
  }

  if (Date.now() - cached.storedAt > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }

  return new Response(cached.body.slice(0), {
    headers: new Headers(cached.headers),
    status: cached.status,
    statusText: cached.statusText,
  });
}

async function storeResponse(key: string, response: Response): Promise<void> {
  if (!response.ok) {
    return;
  }

  const body = await response.clone().arrayBuffer();
  responseCache.set(key, {
    body,
    headers: new Headers(response.headers),
    status: response.status,
    statusText: response.statusText,
    storedAt: Date.now(),
  });
}

export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    responseCache.clear();
    return;
  }

  for (const key of responseCache.keys()) {
    if (key.includes(prefix)) {
      responseCache.delete(key);
    }
  }
}

export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const method = (init?.method ?? "GET").toUpperCase();
  const key = cacheKey(input);
  const isMutation = !["GET", "HEAD"].includes(method);

  if (!isMutation && init?.cache !== "no-store") {
    const cached = cachedResponse(key);

    if (cached) {
      return cached;
    }
  }

  const headers = new Headers(init?.headers ?? {});

  if (!["GET", "HEAD"].includes(method)) {
    await ensureCsrfCookie();

    const xsrfToken = getCookie("XSRF-TOKEN");
    if (xsrfToken) {
      headers.set("X-XSRF-TOKEN", xsrfToken);
    }
  }

  headers.set("Accept", headers.get("Accept") ?? "application/json");

  // Auth header must be managed centrally, never passed in by callers.
  headers.delete("Authorization");

  const authToken = getAuthToken();
  if (authToken) {
    headers.set("Authorization", `Bearer ${authToken}`);
  }

  if (isMutation) {
    invalidateApiCache();
  }

  const response = await fetch(input, {
    ...init,
    credentials: "include",
    cache: init?.cache ?? "default",
    headers,
  });

  if (
    response.status === 401 &&
    typeof window !== "undefined" &&
    window.location.pathname.replace(/\/+$/, "") !== "/login"
  ) {
    clearStoredAuthentication();
    window.location.replace("/login");
  }

  if (!isMutation && init?.cache !== "no-store") {
    await storeResponse(key, response);
  }

  return response;
}

export async function requestJson<T>(
  input: RequestInfo | URL,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const response = await apiFetch(input, init);

  if (!response.ok) {
    throw new Error(`API request failed (${response.status}).`);
  }

  return schema.parse(await response.json());
}
