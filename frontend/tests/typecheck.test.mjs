import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const FRONTEND_DIR = path.dirname(fileURLToPath(import.meta.url)) + '/../';

test('tsc --noEmit exits with code 0 (clean typecheck)', () => {
  const result = spawnSync('node', [
    'node_modules/typescript/bin/tsc',
    '--noEmit',
    '--incremental',
    'false',
  ], {
    cwd: FRONTEND_DIR,
    encoding: 'utf8',
    timeout: 120000,
  });

  assert.equal(result.status, 0, `tsc --noEmit failed:\n${result.stdout}\n${result.stderr}`);
  assert.equal(result.stdout.trim(), '');
  assert.equal(result.stderr.trim(), '');
});
