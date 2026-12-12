import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cumulativeDistances, projectOntoRoute, haversineM } from '../js/geo.js';
import { simulatedFixes } from '../js/simulator.js';

const coords = [[0, 0], [0.01, 0]]; // ~1113 m east
const cum = cumulativeDistances(coords);

test('fixes advance at the given speed and end on the last coord', () => {
  const fixes = simulatedFixes(coords, { speedMps: 14, intervalMs: 1000 });
  assert.ok(fixes.length === 80 || fixes.length === 81, `got ${fixes.length}`);
  for (let i = 1; i < fixes.length - 1; i++) {
    assert.ok(Math.abs(haversineM(fixes[i - 1].coord, fixes[i].coord) - 14) < 0.5);
  }
  assert.deepEqual(fixes.at(-1).coord, coords[1]);
  assert.equal(fixes[1].t - fixes[0].t, 1000);
  assert.ok(Math.abs(fixes[0].headingDeg - 90) < 0.5);
});

test('detour puts exactly 5 fixes ~80 m off the route', () => {
  const fixes = simulatedFixes(coords, { speedMps: 14, intervalMs: 1000, detourAtM: 300 });
  const off = fixes.filter((f) => projectOntoRoute(f.coord, coords, cum).distanceFromRouteM > 40);
  assert.equal(off.length, 5);
  for (const f of off) assert.ok(Math.abs(projectOntoRoute(f.coord, coords, cum).distanceFromRouteM - 80) < 2);
});
