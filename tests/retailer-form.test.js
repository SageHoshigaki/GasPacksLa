import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const script = readFileSync(new URL('../public/pack-haus/site.js', import.meta.url), 'utf8');
test('shared script safely loads pages without a menu or form', () => {
  assert.doesNotThrow(() => vm.runInNewContext(script, { document: { querySelector: () => null } }));
});
test('root entrance preserves query parameters and hash', () => {
  const source = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
  let destination;
  vm.runInNewContext(source, { window: { location: { pathname: '/', search: '?campaign=test', hash: '#retailers', replace: value => { destination = value; } } } });
  assert.equal(destination, '/pack-haus/index.html?campaign=test#retailers');
});
