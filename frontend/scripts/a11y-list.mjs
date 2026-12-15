import { scanDirectory } from "../lib/a11y-scan.mjs";

const findings = scanDirectory("app");
const rule = process.argv[2];

for (const f of findings) {
  if (!rule || f.rule === rule) {
    console.log(`${f.rule}\t${f.message}`);
  }
}
