import { scanDirectory } from "../lib/a11y-scan.mjs";

const findings = scanDirectory("app");
const byRule = {};

for (const f of findings) {
  byRule[f.rule] = (byRule[f.rule] || 0) + 1;
}

console.log(JSON.stringify(byRule, null, 2));
console.log("total", findings.length);
