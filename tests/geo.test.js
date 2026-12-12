import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodePolyline, haversineM, bearingDeg, cumulativeDistances, projectOntoRoute } from '../js/geo.js';

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} not within ${tol} of ${b}`);

test('decodePolyline decodes Google sample at precision 5', () => {
  const got = decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@', 5);
  const want = [[-120.2, 38.5], [-120.95, 40.7], [-126.453, 43.252]];
  assert.equal(got.length, 3);
  got.forEach((c, i) => { near(c[0], want[i][0], 1e-6); near(c[1], want[i][1], 1e-6); });
});

test('haversineM ~1112 m per 0.01 deg latitude', () => {
  near(haversineM([-70.65, -33.45], [-70.65, -33.46]), 1112, 1);
});

test('bearingDeg cardinal directions', () => {
  near(bearingDeg([0, 0], [0, 1]), 0, 0.01);
  near(bearingDeg([0, 0], [1, 0]), 90, 0.01);
  near(bearingDeg([0, 0], [0, -1]), 180, 0.01);
});

test('projectOntoRoute projects onto nearest segment', () => {
  const coords = [[0, 0], [0.001, 0]];
  const p = projectOntoRoute([0.0005, 0.0001], coords, cumulativeDistances(coords));
  assert.equal(p.index, 0);
  near(p.distanceFromRouteM, 11, 1);
  near(p.distanceAlongM, 55.6, 1);
});

test('projectOntoRoute clamps beyond last vertex', () => {
  const coords = [[0, 0], [0.001, 0]];
  const cum = cumulativeDistances(coords);
  const p = projectOntoRoute([0.002, 0], coords, cum);
  near(p.point[0], 0.001, 1e-9);
  near(p.distanceAlongM, cum[1], 0.01);
});
