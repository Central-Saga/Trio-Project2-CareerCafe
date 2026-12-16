import "@testing-library/jest-dom";
import { beforeAll, afterAll, afterEach, vi } from "vitest";
import { server } from "./mocks/server";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

Object.defineProperty(HTMLFormElement.prototype, "submit", {
  value: vi.fn(),
  writable: true,
});

Object.defineProperty(HTMLInputElement.prototype, "checkValidity", {
  value: vi.fn().mockReturnValue(true),
  writable: true,
});

Object.defineProperty(HTMLInputElement.prototype, "reportValidity", {
  value: vi.fn().mockReturnValue(true),
  writable: true,
});

// Mock window.location for router navigation
Object.defineProperty(window, "location", {
  value: {
    href: "http://localhost:3000",
    origin: "http://localhost:3000",
    pathname: "/login",
    replace: vi.fn(),
    assign: vi.fn(),
    pushState: vi.fn(),
    replaceState: vi.fn(),
  },
  writable: true,
  configurable: true,
});

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, "localStorage", { value: localStorageMock });
Object.defineProperty(window, "sessionStorage", { value: localStorageMock });

