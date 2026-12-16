import { ESLint } from "eslint";
import { describe, it, expect } from "vitest";

describe("ESLint clean", () => {
    it("reports 0 errors on frontend/app directory", { timeout: 180000 }, async () => {
        const eslint = new ESLint({
            cwd: process.cwd(),
        });

        const results = await eslint.lintFiles(["app/**/*.{ts,tsx}"]);
        const totalErrors = results.reduce((sum, r) => sum + r.errorCount, 0);
        const totalWarnings = results.reduce((sum, r) => sum + r.warningCount, 0);

        // eslint-clean test for issue #330: 0 errors required
        expect(totalErrors).toBe(0);
        // Warnings are acceptable per issue definition, but log for visibility
        if (totalWarnings > 0) {
            console.warn(`ESLint warnings: ${totalWarnings}`);
        }
    });
});