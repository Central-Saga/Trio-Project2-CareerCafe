import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRedirectPath,
  normalizeRole,
  parseCookie,
  resolveApiBaseUrl,
  resolveApiOrigin,
} from '../lib/api-config.mjs';

test('resolveApiBaseUrl falls back to default when value empty', () => {
  assert.equal(resolveApiBaseUrl(undefined), 'http://localhost:8000/api/v1');
  assert.equal(resolveApiBaseUrl(''), 'http://localhost:8000/api/v1');
  assert.equal(resolveApiBaseUrl('   '), 'http://localhost:8000/api/v1');
});

test('resolveApiBaseUrl trims whitespace and trailing slashes', () => {
  assert.equal(
    resolveApiBaseUrl('  http://127.0.0.1:8000/api/v1//  '),
    'http://127.0.0.1:8000/api/v1',
  );
});

test('resolveApiOrigin strips api suffix', () => {
  assert.equal(
    resolveApiOrigin('http://localhost:8000/api/v1'),
    'http://localhost:8000',
  );
  assert.equal(
    resolveApiOrigin('http://localhost:8000/api'),
    'http://localhost:8000',
  );
  assert.equal(
    resolveApiOrigin('http://localhost:8000'),
    'http://localhost:8000',
  );
});

test('parseCookie reads value by name', () => {
  const header = 'XSRF-TOKEN=abc%3D123; other=1';
  assert.equal(parseCookie(header, 'XSRF-TOKEN'), 'abc=123');
  assert.equal(parseCookie(header, 'other'), '1');
});

test('parseCookie returns empty string when cookie missing', () => {
  assert.equal(parseCookie('a=1; b=2', 'XSRF-TOKEN'), '');
});

test('parseCookie keeps raw value when decode fails', () => {
  assert.equal(parseCookie('bad=%E0%A4%A', 'bad'), '%E0%A4%A');
});

test('normalizeRole lowercases and defaults to mentee', () => {
  assert.equal(normalizeRole('Admin'), 'admin');
  assert.equal(normalizeRole(undefined), 'mentee');
});

test('getRedirectPath maps role to dashboard', () => {
  assert.equal(getRedirectPath('admin'), '/admin/dashboard');
  assert.equal(getRedirectPath('MENTOR'), '/mentor/dashboard');
  assert.equal(getRedirectPath('mentee'), '/');
  assert.equal(getRedirectPath('unknown'), '/');
});
