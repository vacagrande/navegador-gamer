// Fixture captured with:
// curl -G https://valhalla1.openstreetmap.de/route --data-urlencode 'json={"locations":[{"lat":40.4168,"lon":-3.7038},{"lat":40.4153,"lon":-3.6823}],"costing":"auto","directions_options":{"language":"es-ES","units":"kilometers"}}'
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseValhalla, fetchRoute, RoutingError } from '../js/routing.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/valhalla-route.json', import.meta.url)));
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

test('parseValhalla builds a Route from a real response', () => {
  const r = parseValhalla(fixture);
  assert.ok(r.coords.length > 1);
  assert.equal(r.cumDist.length, r.coords.length);
  assert.ok(Math.abs(r.lengthM - fixture.trip.summary.length * 1000) < 1);
  assert.equal(r.timeS, fixture.trip.summary.time);
  assert.equal(r.maneuvers.length, fixture.trip.legs[0].maneuvers.length);
  assert.equal(r.maneuvers[0].distanceAlongM, 0);
  for (const m of r.maneuvers) {
    assert.equal(typeof m.verbal, 'string');
    assert.ok(m.verbal.length > 0);
    assert.equal(m.distanceAlongM, r.cumDist[m.shapeIndex]);
  }
});

test('parseValhalla throws RoutingError on error 442', () => {
  assert.throws(
    () => parseValhalla({ error_code: 442, error: 'No path could be found for input' }),
    (e) => e instanceof RoutingError && e.message === 'No encontré una ruta en auto hasta ahí.',
  );
});

test('fetchRoute rejects with RoutingError on timeout', async () => {
  globalThis.fetch = () => Promise.reject(new DOMException('', 'TimeoutError'));
  await assert.rejects(
    fetchRoute([-3.7, 40.4], [-3.68, 40.41]),
    (e) => e instanceof RoutingError && e.message === 'El servidor de rutas no responde. Reintenta en un momento.',
  );
});

test('fetchRoute parses an HTTP 400 error body as RoutingError', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ error_code: 442, error: 'x' }), { status: 400 });
  await assert.rejects(fetchRoute([-3.7, 40.4], [-3.68, 40.41]), RoutingError);
});
