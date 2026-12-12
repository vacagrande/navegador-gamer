import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POI_CATEGORIES, categoryFor, poiIconExpression } from '../js/poi.js';

test('categoryFor maps OpenMapTiles classes', () => {
  assert.equal(categoryFor({ class: 'fast_food' }), 'food');
  assert.equal(categoryFor({ class: 'atm' }), 'bank');
  assert.equal(categoryFor({ class: 'pharmacy' }), 'health');
  assert.equal(categoryFor({ class: 'zoo' }), null);
});

test('shop means groceries/supermarkets only, not every store', () => {
  assert.equal(categoryFor({ class: 'grocery' }), 'shop');
  assert.equal(categoryFor({ class: 'shop', subclass: 'supermarket' }), 'shop');
  assert.equal(categoryFor({ class: 'shop', subclass: 'shoes' }), null);
  assert.equal(categoryFor({ class: 'clothing_store' }), null);
});

test('poiIconExpression is a match expression over known icons', () => {
  const expr = poiIconExpression();
  assert.equal(expr[0], 'match');
  assert.deepEqual(expr[1], ['get', 'subclass']);
  const allowed = new Set([...POI_CATEGORIES.map((c) => `poi-${c}`), '']);
  const outputs = JSON.stringify(expr).match(/"poi-[a-z]+"/g).map((s) => JSON.parse(s));
  for (const o of outputs) assert.ok(allowed.has(o), `unexpected output ${o}`);
  assert.ok(outputs.includes('poi-shop'));
});
