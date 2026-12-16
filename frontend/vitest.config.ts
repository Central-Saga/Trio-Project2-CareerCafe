import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    include: [
      "tests/**/*.test.ts",
      "tests/**/*.test.tsx",
      "tests/**/*.test.mjs",
    ],
    exclude: ["node_modules/**", "e2e/**", ".next/**"],
    setupFiles: ["tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "lcov"],
      reportsDirectory: "coverage",
      include: [
        "lib/**/*.{ts,mjs}",
        "components/**/*.tsx",
        "app/login/**/*.tsx",
      ],
      thresholds: {
        global: {
          lines: 60,
          functions: 60,
          statements: 60,
          branches: 50,
        },
        "lib/**": {
          lines: 80,
          functions: 80,
          statements: 80,
          branches: 70,
        },
        "app/login/**": {
          lines: 80,
          functions: 80,
          statements: 80,
          branches: 70,
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
