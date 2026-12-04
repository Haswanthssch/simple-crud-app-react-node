// Focused regression test for the cross-spawn and http-proxy-middleware CVE bumps.
//
// Reads the committed frontend lockfile and asserts that the two vulnerable
// transitive packages resolve to (at least) their patched versions. It fails on
// the pre-fix lockfile and passes once the pins are updated, so it guards the
// security baseline without requiring a running server.

const fs = require('fs');
const path = require('path');

const lockPath = path.resolve(__dirname, '..', 'package-lock.json');
const packages = JSON.parse(fs.readFileSync(lockPath, 'utf8')).packages;

function parseVersion(v) {
  return String(v)
    .split('.')
    .map((n) => parseInt(n, 10));
}

function gte(a, b) {
  const A = parseVersion(a);
  const B = parseVersion(b);
  const len = Math.max(A.length, B.length);
  for (let i = 0; i < len; i += 1) {
    const x = A[i] || 0;
    const y = B[i] || 0;
    if (x > y) return true;
    if (x < y) return false;
  }
  return true;
}

describe('CVE dependency bumps', () => {
  test('cross-spawn is at least 7.1.0', () => {
    const entry = packages['node_modules/cross-spawn'];
    expect(entry).toBeDefined();
    expect(gte(entry.version, '7.1.0')).toBe(true);
  });

  test('http-proxy-middleware is at least 2.0.12', () => {
    const entry = packages['node_modules/http-proxy-middleware'];
    expect(entry).toBeDefined();
    expect(gte(entry.version, '2.0.12')).toBe(true);
  });
});