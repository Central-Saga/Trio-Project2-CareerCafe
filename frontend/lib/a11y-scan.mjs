/**
 * Static accessibility scanner for the Next.js app source.
 *
 * Pure JavaScript so it runs under `node --test` without extra tooling.
 * Rules cover the checks that matter for keyboard users and screen readers:
 * - accessible names on interactive controls
 * - form fields bound to labels
 * - landmarks (main) and skip link
 * - dialog semantics for modal overlays
 * - color contrast classes below WCAG AA
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Text color utilities that fail WCAG AA (>= 4.5:1) on white/off-white. */
export const LOW_CONTRAST_TEXT_CLASSES = [
  "text-gray-300",
  "text-gray-400",
  "text-red-500",
  "text-amber-500",
  "text-yellow-500",
  "text-blue-400",
  "text-green-400",
  "text-emerald-400",
];

/** Utilities that are exempt: placeholder text is not content, icons need 3:1. */
const CONTRAST_EXEMPT_PREFIXES = ["placeholder:", "hover:", "focus:", "group-hover:"];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);

    if (statSync(path).isDirectory()) {
      walk(path, out);
    } else if (path.endsWith(".tsx")) {
      out.push(path);
    }
  }

  return out;
}

/**
 * Find the end of a JSX opening tag, ignoring `>` inside strings or braces.
 */
function findTagEnd(source, from) {
  let quote = null;
  let braceDepth = 0;

  for (let i = from; i < source.length; i++) {
    const char = source[i];

    if (quote) {
      if (char === "\\") {
        i++;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }

    if (char === "{") {
      braceDepth++;
      continue;
    }

    if (char === "}") {
      braceDepth--;
      continue;
    }

    if (char === ">" && braceDepth === 0) {
      return i;
    }
  }

  return -1;
}

/**
 * Extract every JSX element with its attributes and inner content.
 */
function parseElements(source) {
  const elements = [];
  const tagRe = /<([A-Za-z][A-Za-z0-9._-]*)\b/g;
  let match;

  while ((match = tagRe.exec(source)) !== null) {
    const name = match[1];
    const attrStart = match.index + name.length + 1;
    const tagEnd = findTagEnd(source, attrStart);

    if (tagEnd === -1) continue;

    const attributes = source.slice(attrStart, tagEnd);
    const selfClosing = attributes.trimEnd().endsWith("/");

    let inner = "";
    let end = tagEnd + 1;

    if (!selfClosing) {
      const closeRe = new RegExp(`</${name}\\s*>`, "g");
      closeRe.lastIndex = tagEnd + 1;

      let depth = 1;
      let openRe = new RegExp(`<${name}\\b`, "g");
      openRe.lastIndex = tagEnd + 1;

      const closeMatch = closeRe.exec(source);
      const openMatch = openRe.exec(source);

      if (closeMatch && (!openMatch || openMatch.index > closeMatch.index)) {
        inner = source.slice(tagEnd + 1, closeMatch.index);
        end = closeRe.lastIndex;
      } else {
        while (depth > 0) {
          const nextOpen = openRe.exec(source);
          const nextClose = closeRe.exec(source);

          if (!nextClose) break;

          if (nextOpen && nextOpen.index < nextClose.index) {
            depth++;
          } else {
            depth--;

            if (depth === 0) {
              inner = source.slice(tagEnd + 1, nextClose.index);
              end = closeRe.lastIndex;
            }
          }
        }
      }
    }

    elements.push({
      name,
      attributes,
      inner,
      start: match.index,
      end,
      line: source.slice(0, match.index).split("\n").length,
    });

    tagRe.lastIndex = Math.max(tagRe.lastIndex, end);
  }

  return elements;
}

/**
 * Read an attribute value, handling both quoted and expression values.
 */
function attributeValue(attributes, name) {
  const quoted = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`).exec(attributes);
  if (quoted) return quoted[1];

  const single = new RegExp(`\\b${name}\\s*=\\s*'([^']*)'`).exec(attributes);
  if (single) return single[1];

  const expression = new RegExp(`\\b${name}\\s*=\\s*\\{([^}]*)\\}`).exec(attributes);
  if (expression) return expression[1].trim();

  return null;
}

/**
 * Text visible inside an element, including strings inside JSX expressions.
 */
function visibleText(markup) {
  let text = markup.replace(/<svg[\s\S]*?<\/svg>/g, " ");

  const expressions = text.match(/\{[^{}]*\}/g) || [];
  for (const expression of expressions) {
    const strings = expression.match(/"([^"]+)"|'([^']+)'/g) || [];
    text = text.replace(expression, ` ${strings.join(" ")} `);
  }

  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^{}]*\}/g, " ")
    .replace(/&[a-z]+;/g, " ")
    .replace(/[→←✕✖×·•]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function hasAccessibleName(element) {
  const ariaLabel = attributeValue(element.attributes, "aria-label");

  if (ariaLabel && ariaLabel.replace(/["']/g, "").trim().length > 0) return true;
  if (attributeValue(element.attributes, "aria-labelledby") !== null) return true;
  if (attributeValue(element.attributes, "title") !== null) return true;

  return visibleText(element.inner).length > 0;
}

/**
 * Scan one source file and return a list of findings.
 *
 * @param {string} source
 * @param {string} label
 * @returns {{rule: string, message: string}[]}
 */
export function scanSource(source, label) {
  const findings = [];
  const elements = parseElements(source);

  const labelTargets = new Set();
  for (const element of elements) {
    if (element.name !== "label") continue;

    const htmlFor = attributeValue(element.attributes, "htmlFor");

    if (htmlFor) {
      labelTargets.add(htmlFor.replace(/["']/g, ""));
    }
  }

  for (const element of elements) {
    if (element.name === "button" && !hasAccessibleName(element)) {
      findings.push({
        rule: "button-name",
        message: `${label}:${element.line} button tanpa accessible name`,
      });
    }

    if (["input", "textarea", "select"].includes(element.name)) {
      const type = attributeValue(element.attributes, "type");

      if (type?.replace(/["']/g, "") === "hidden") continue;

      const id = attributeValue(element.attributes, "id");
      const ariaLabel = attributeValue(element.attributes, "aria-label");
      const ariaLabelledBy = attributeValue(element.attributes, "aria-labelledby");

      const hasName =
        (ariaLabel && ariaLabel.replace(/["']/g, "").trim().length > 0) ||
        (ariaLabelledBy && ariaLabelledBy.trim().length > 0);

      if (!id) {
        findings.push({
          rule: "form-field-label",
          message: `${label}:${element.line} field <${element.name}> tanpa id (tidak bisa terhubung ke <label>)`,
        });
      } else if (!hasName && !labelTargets.has(id.replace(/["']/g, ""))) {
        findings.push({
          rule: "form-field-label",
          message: `${label}:${element.line} field <${element.name} id="${id}"> tanpa <label htmlFor>`,
        });
      }
    }

    if (element.name === "img" && attributeValue(element.attributes, "alt") === null) {
      findings.push({
        rule: "image-alt",
        message: `${label}:${element.line} <img> tanpa alt`,
      });
    }

    if (element.name === "main" && attributeValue(element.attributes, "id") === null) {
      findings.push({
        rule: "main-landmark",
        message: `${label}:${element.line} <main> tanpa id (skip link tidak bisa fokus)`,
      });
    }

    if (["div", "span"].includes(element.name)) {
      const hasClick = /\bonClick\s*=/.test(element.attributes);
      const className = attributeValue(element.attributes, "className") || "";
      const isBackdrop = /absolute inset-0/.test(className);
      const hasRole = attributeValue(element.attributes, "role") !== null;
      const hasTabIndex = attributeValue(element.attributes, "tabIndex") !== null;

      if (hasClick && !isBackdrop && !hasRole && !hasTabIndex) {
        findings.push({
          rule: "interactive-role",
          message: `${label}:${element.line} <${element.name}> onClick tanpa role/tabIndex`,
        });
      }
    }
  }

  // Modal overlays need dialog semantics.
  for (const element of elements) {
    const className = attributeValue(element.attributes, "className") || "";

    if (!/fixed inset-0/.test(className)) continue;

    // Backdrop button: overlay penutup navigasi, bukan dialog.
    if (element.name === "button") continue;

    const overlay = source.slice(element.start, element.end + 4000);
    const hasDialog = /role=["']dialog["']/.test(overlay);

    if (!hasDialog) {
      findings.push({
        rule: "dialog-role",
        message: `${label}:${element.line} overlay modal tanpa role="dialog"`,
      });
    }
  }

  for (const className of LOW_CONTRAST_TEXT_CLASSES) {
    const classRe = new RegExp(
      `(^|[\\s"'])${className}(?=[\\s"'])`,
      "g",
    );

    let match;

    while ((match = classRe.exec(source)) !== null) {
      const before = source.slice(Math.max(0, match.index - 40), match.index);

      if (CONTRAST_EXEMPT_PREFIXES.some((prefix) => before.includes(prefix))) {
        continue;
      }

      const line = source.slice(0, match.index).split("\n").length;

      findings.push({
        rule: "color-contrast",
        message: `${label}:${line} ${className} gagal kontras WCAG AA`,
      });
    }
  }

  return findings;
}

/**
 * Scan a directory of TSX files.
 *
 * @param {string} root
 */
export function scanDirectory(root) {
  const findings = [];

  for (const file of walk(root)) {
    const source = readFileSync(file, "utf8");
    findings.push(...scanSource(source, file));
  }

  return findings;
}
