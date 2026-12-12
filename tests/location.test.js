import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nearestStreet, nearestArea } from '../js/location.js';

const HERE = [-3.7038, 40.4168];
const line = (name, coords, extra = {}) => ({ geometry: { type: 'LineString', coordinates: coords }, properties: { name, ...extra } });
const place = (name, cls, coord, extra = {}) => ({ geometry: { type: 'Point', coordinates: coord }, properties: { name, class: cls, ...extra } });
// ~0.0001 deg lat = 11 m
const eastWest = (lat) => [[-3.705, lat], [-3.702, lat]];

test('nearestStreet picks the closest named street', () => {
  const feats = [line('Calle Lejana', eastWest(40.4172)), line('Calle Cerca', eastWest(40.4169))];
  assert.equal(nearestStreet(feats, HERE), 'Calle Cerca');
});

test('nearestStreet measures to the segment, not only its end points', () => {
  const longOne = line('Gran Vía', [[-3.72, 40.4168], [-3.69, 40.4168]]);
  const shortOne = line('Calle Corta', [[-3.7041, 40.4172], [-3.7040, 40.4173]]);
  assert.equal(nearestStreet([shortOne, longOne], HERE), 'Gran Vía');
});

test('nearestStreet prefers the Spanish name and handles multi-lines', () => {
  const f = { geometry: { type: 'MultiLineString', coordinates: [eastWest(40.4169)] }, properties: { name: 'Main St', 'name:es': 'Calle Mayor' } };
  assert.equal(nearestStreet([f], HERE), 'Calle Mayor');
});

test('nearestStreet ignores unnamed and far-away streets', () => {
  assert.equal(nearestStreet([line('', eastWest(40.4168)), line('Calle Lejos', eastWest(40.4200))], HERE), null);
  assert.equal(nearestStreet([], HERE), null);
});

test('nearestArea prefers a nearby neighbourhood over the city', () => {
  const feats = [
    place('Madrid', 'city', [-3.7035, 40.4167]),
    place('Sol', 'neighbourhood', [-3.7050, 40.4175]),
    place('Lavapiés', 'neighbourhood', [-3.7010, 40.4090]),
  ];
  assert.equal(nearestArea(feats, HERE), 'Sol');
});

test('nearestArea falls back to the town when no neighbourhood is close', () => {
  const feats = [place('Pueblo', 'village', [-3.70, 40.42]), place('Barrio Lejano', 'suburb', [-3.60, 40.50])];
  assert.equal(nearestArea(feats, HERE), 'Pueblo');
});

test('nearestArea ignores other place kinds and returns null when empty', () => {
  assert.equal(nearestArea([place('España', 'country', HERE), place('Madrid', 'state', HERE)], HERE), null);
  assert.equal(nearestArea([], HERE), null);
});
