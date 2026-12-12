import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchCategory, placeMatches, nearbyPlaces } from '../js/categories.js';

test('recognises place types in Spanish, with plurals, accents and "cerca"', () => {
  assert.equal(matchCategory('farmacia').label, 'Farmacia');
  assert.equal(matchCategory('Farmacias').label, 'Farmacia');
  assert.equal(matchCategory('restaurantes cerca').label, 'Restaurante');
  assert.equal(matchCategory('  Café ').label, 'Café');
  assert.equal(matchCategory('farmacia más cercana').label, 'Farmacia');
  assert.equal(matchCategory('bares cerca de aquí').label, 'Bar');
  assert.equal(matchCategory('hoteles').label, 'Hotel');
  assert.equal(matchCategory('bares').label, 'Bar');
  assert.equal(matchCategory('tiendas de ropa').label, 'Tienda de ropa');
  assert.equal(matchCategory('gasolinera').label, 'Gasolinera');
  assert.equal(matchCategory('Bencinera').label, 'Gasolinera');
  assert.equal(matchCategory('supermercados').label, 'Supermercado');
});

test('names and addresses are not mistaken for place types', () => {
  assert.equal(matchCategory('Museo del Prado'), null);
  assert.equal(matchCategory('Calle Mayor 5'), null);
  assert.equal(matchCategory(''), null);
});

test('placeMatches checks class, subclass or icon category', () => {
  assert.ok(placeMatches(matchCategory('farmacia'), { class: 'pharmacy', subclass: 'pharmacy' }));
  assert.ok(!placeMatches(matchCategory('farmacia'), { class: 'cafe', subclass: 'cafe' }));
  assert.ok(placeMatches(matchCategory('supermercado'), { class: 'grocery', subclass: 'supermarket' }));
  assert.ok(placeMatches(matchCategory('tienda'), { class: 'shop', subclass: 'shoes', name: 'X' }));
  assert.ok(placeMatches(matchCategory('gasolinera'), { class: 'fuel', subclass: 'fuel' }));
  assert.ok(!placeMatches(matchCategory('gasolinera'), { class: 'fuel', subclass: 'charging_station' }));
});

const pt = (lon, lat, properties) => ({ geometry: { type: 'Point', coordinates: [lon, lat] }, properties });

test('nearbyPlaces returns named matches, nearest first, without duplicates', () => {
  const origin = [-3.7038, 40.4168];
  const features = [
    pt(-3.7000, 40.4168, { class: 'pharmacy', subclass: 'pharmacy', name: 'Farmacia Lejos' }),
    pt(-3.7035, 40.4168, { class: 'pharmacy', subclass: 'pharmacy', name: 'Farmacia Cerca' }),
    pt(-3.7035, 40.4168, { class: 'pharmacy', subclass: 'pharmacy', name: 'Farmacia Cerca' }), // tile duplicate
    pt(-3.7036, 40.4168, { class: 'pharmacy', subclass: 'pharmacy' }), // no name
    pt(-3.7037, 40.4168, { class: 'cafe', subclass: 'cafe', name: 'Café' }),
    { geometry: { type: 'Polygon', coordinates: [] }, properties: { class: 'pharmacy', name: 'Rara' } },
  ];
  const out = nearbyPlaces(features, origin, matchCategory('farmacias'));
  assert.deepEqual(out.map((p) => p.label), ['Farmacia Cerca', 'Farmacia Lejos']);
  assert.deepEqual(out[0].coord, [-3.7035, 40.4168]);
  assert.match(out[0].sublabel, /^Farmacia · \d+ m$/);
  assert.match(out[1].sublabel, /^Farmacia · 320 m$/);
});

test('nearbyPlaces respects the limit and prefers the Spanish name', () => {
  const origin = [0, 0];
  const features = Array.from({ length: 12 }, (_, i) => pt(i * 0.001, 0, { class: 'bar', subclass: 'bar', name: `Bar ${i}`, 'name:es': `Bar es ${i}` }));
  const out = nearbyPlaces(features, origin, matchCategory('bar'), { limit: 5 });
  assert.equal(out.length, 5);
  assert.equal(out[0].label, 'Bar es 0');
  assert.match(nearbyPlaces(features, origin, matchCategory('bar'), { limit: 12 })[10].sublabel, /· 1,1 km$/);
});
