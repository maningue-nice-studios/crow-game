const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const T = require('../js/texts.js');
test('Portuguese and English have the same texts, none empty', () => {
  assert.deepEqual(Object.keys(T.pt).sort(), Object.keys(T.en).sort());
  for (const l of ['pt', 'en']) for (const [k, v] of Object.entries(T[l])) assert.ok(typeof v === 'object' ? Object.values(v).every(Boolean) : v, `${l}.${k}`);
  assert.equal(T.pt.facts.length, T.en.facts.length);
});
test('every text the page asks for exists', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  for (const [, k] of html.matchAll(/data-t="(\w+)"/g)) assert.ok(T.pt[k], k);
});
