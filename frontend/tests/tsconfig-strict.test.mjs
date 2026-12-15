import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readTsconfig() {
  const raw = readFileSync(path.join(root, 'tsconfig.json'), 'utf8');
  return JSON.parse(raw);
}

test('tsconfig compilerOptions.strict is true', () => {
  const config = readTsconfig();
  assert.equal(config.compilerOptions.strict, true);
});

test('tsconfig has noEmit enabled', () => {
  const config = readTsconfig();
  assert.equal(config.compilerOptions.noEmit, true);
});
