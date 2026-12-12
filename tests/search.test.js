// Fixture captured with:
// curl -G https://photon.komoot.io/api/ --data-urlencode q=hospital -d lat=40.4168 -d lon=-3.7038 -d limit=6
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parsePhoton, searchPlaces } from '../js/search.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/photon.json', import.meta.url)));
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

test('parsePhoton returns up to 6 places with finite coords', () => {
  const places = parsePhoton(fixture);
  assert.ok(places.length > 0 && places.length <= 6);
  for (const p of places) {
    assert.ok(p.label.length > 0);
    assert.equal(typeof p.sublabel, 'string');
    assert.ok(Number.isFinite(p.coord[0]) && Number.isFinite(p.coord[1]));
  }
  assert.equal(places[0].label, 'Hospital');
  assert.equal(places[0].sublabel, 'Daganzo de Arriba, Comunidad de Madrid');
});

test('parsePhoton uses street + housenumber when there is no name', () => {
  const [p] = parsePhoton({ features: [{ geometry: { coordinates: [1, 2] }, properties: { street: 'Calle Mayor', housenumber: '5', city: 'Madrid' } }] });
  assert.equal(p.label, 'Calle Mayor 5');
  assert.deepEqual(p.coord, [1, 2]);
});

test('parsePhoton returns [] for empty features', () => {
  assert.deepEqual(parsePhoton({ features: [] }), []);
});

test('searchPlaces with blank query resolves [] without fetching', async () => {
  let called = false;
  globalThis.fetch = async () => { called = true; return new Response('{}'); };
  assert.deepEqual(await searchPlaces('   ', [0, 0]), []);
  assert.equal(called, false);
});
