#!/usr/bin/env node
/**
 * Generate OpenAPI contract from backend/routes/api.php.
 *
 * Usage: node scripts/generate-openapi.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROUTES_FILE = path.join(ROOT, "..", "backend", "routes", "api.php");
const OUTPUT_FILE = path.join(ROOT, "docs", "openapi.json");

const methods = new Set(["get", "post", "put", "patch", "delete"]);
const routePattern = /Route::(get|post|put|patch|delete)\s*\(\s*['"]([^'"]+)['"]/g;
const routes = new Map();
const source = fs.readFileSync(ROUTES_FILE, "utf8");
const matches = [...source.matchAll(routePattern)];
console.log("Matches:", matches.length);

for (const match of matches) {
  console.log("match:", match[1], match[2]);
  const method = match[1].toLowerCase();
  if (!methods.has(method)) {
    continue;
  }

  const routePath = `/api/v1${match[2]}`;
  const operation = {
    tags: [routePath.split("/").filter(Boolean)[1] ?? "general"],
    summary: `${method.toUpperCase()} ${routePath}`,
    responses: {
      "200": {
        description: "Successful response",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ApiEnvelope" },
          },
        },
      },
      "422": {
        description: "Validation failed",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ApiEnvelope" },
          },
        },
      },
    },
  };

  if (method === "post" || method === "put" || method === "patch") {
    operation.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: { type: "object", additionalProperties: true },
        },
        "multipart/form-data": {
          schema: { type: "object", additionalProperties: true },
        },
      },
    };
  }

  if (routePath === "/api/v1/posts" && method === "post") {
    operation.parameters = [
      {
        name: "Idempotency-Key",
        in: "header",
        required: false,
        schema: { type: "string", minLength: 1, maxLength: 255 },
      },
    ];
  }

  routes.set(routePath, {
    ...(routes.get(routePath) ?? {}),
    [method]: operation,
  });
}

const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Career Café API",
    version: "1.0.0",
    description: "Kontrak API Career Café. Ditolak dari backend/routes/api.php.",
  },
  servers: [{ url: "http://localhost:8000" }],
  paths: Object.fromEntries(
    [...routes.entries()].sort(([left], [right]) => left.localeCompare(right)),
  ),
  components: {
    securitySchemes: {
      cookieAuth: { type: "apiKey", in: "cookie", name: "career_cafe_session" },
      bearerAuth: { type: "http", scheme: "bearer" },
    },
    schemas: {
      ApiEnvelope: {
        type: "object",
        required: ["success"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {},
          pagination: {
            type: "object",
            properties: {
              current_page: { type: "integer" },
              last_page: { type: "integer" },
              per_page: { type: "integer" },
              total: { type: "integer" },
            },
          },
          errors: {
            type: "object",
            additionalProperties: { type: "array", items: { type: "string" } },
          },
        },
      },
    },
  },
};

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(OUTPUT_FILE, `${JSON.stringify(openapi, null, 2)}\n`);

console.log(`OpenAPI contract written to ${path.relative(ROOT, OUTPUT_FILE)}`);
console.log(`${Object.keys(routes).length} paths, ${Object.values(routes).reduce((sum, item) => sum + Object.keys(item).length, 0)} operations`);
