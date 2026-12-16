import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server";
import { apiFetch, API_BASE_URL, API_ORIGIN } from "@/lib/api";

describe("apiFetch with mocked API", () => {
  beforeEach(() => {
    localStorage.clear();
    document.cookie = "XSRF-TOKEN=; Max-Age=0; path=/";
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exposes base url and origin from env", () => {
    expect(API_BASE_URL).toMatch(/\/api\/v1$/);
    expect(API_ORIGIN).not.toMatch(/\/api\/v1$/);
  });

  it("sends GET request with credentials and no Authorization header", async () => {
    let capturedHeader: string | null = null;

    server.use(
      http.get(`${API_BASE_URL}/mentors`, ({ request }) => {
        capturedHeader = request.headers.get("Authorization");
        return HttpResponse.json({ success: true, data: [] });
      }),
    );

    const response = await apiFetch(`${API_BASE_URL}/mentors`, {
      headers: { Authorization: "Bearer leaked" },
    });

    expect(response.ok).toBe(true);
    expect(capturedHeader).toBeNull();
  });

  it("requests CSRF cookie before mutating request and forwards XSRF token", async () => {
    let csrfCalls = 0;
    let xsrfHeader: string | null = null;

    server.use(
      http.get(`${API_ORIGIN}/sanctum/csrf-cookie`, () => {
        csrfCalls++;
        return new HttpResponse(null, {
          status: 204,
          headers: { "Set-Cookie": "XSRF-TOKEN=token-123; Path=/" },
        });
      }),
      http.post(`${API_BASE_URL}/login`, ({ request }) => {
        xsrfHeader = request.headers.get("X-XSRF-TOKEN");
        return HttpResponse.json({ success: true, data: { user: {} } });
      }),
    );

    const response = await apiFetch(`${API_BASE_URL}/login`, {
      method: "POST",
      body: JSON.stringify({ email: "a@b.c", password: "password123" }),
    });

    expect(response.ok).toBe(true);
    expect(csrfCalls).toBe(1);
    expect(xsrfHeader).toBe("token-123");
  });

  it("throws when CSRF endpoint fails", async () => {
    server.use(
      http.get(`${API_ORIGIN}/sanctum/csrf-cookie`, () =>
        HttpResponse.json({}, { status: 500 }),
      ),
    );

    await expect(
      apiFetch(`${API_BASE_URL}/login`, { method: "POST" }),
    ).rejects.toThrow(/Unable to initialize CSRF protection/i);
  });

  it("returns server error response without throwing", async () => {
    server.use(
      http.get(`${API_BASE_URL}/jobs`, () =>
        HttpResponse.json(
          { success: false, message: "Boom" },
          { status: 500 },
        ),
      ),
    );

    const response = await apiFetch(`${API_BASE_URL}/jobs`);

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toMatchObject({ message: "Boom" });
  });

  it("clears stored auth on 401 outside login page", async () => {
    localStorage.setItem("user_name", "Tri");
    localStorage.setItem("user_role", "mentee");
    localStorage.setItem("user_email", "tri@example.com");

    server.use(
      http.get(`${API_BASE_URL}/jobs`, () =>
        HttpResponse.json({ success: false, message: "Unauthorized" }, { status: 401 }),
      ),
    );

    const replace = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, pathname: "/jobs", replace },
    });

    const response = await apiFetch(`${API_BASE_URL}/jobs`);

    expect(response.status).toBe(401);
    expect(localStorage.getItem("user_name")).toBeNull();
    expect(localStorage.getItem("user_role")).toBeNull();
    expect(localStorage.getItem("user_email")).toBeNull();
    expect(replace).toHaveBeenCalledWith("/login");
  });
});
