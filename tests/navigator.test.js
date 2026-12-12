import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cumulativeDistances } from '../js/geo.js';
import { createNavigator, STAGES, OFF_ROUTE_M, ARRIVE_M } from '../js/navigator.js';

// L-shaped route: ~1000 m east, then ~500 m north. Turn maneuver at the corner.
const coords = [[0, 0], [0.009, 0], [0.009, 0.0045]];
const cumDist = cumulativeDistances(coords);
const TURN = cumDist[1];
const route = {
  coords, cumDist, lengthM: cumDist[2], timeS: 300,
  maneuvers: [
    { type: 1, instruction: 'Salga.', verbal: 'Salga.', street: 'A', shapeIndex: 0, distanceAlongM: 0 },
    { type: 15, instruction: 'Gire a la izquierda.', verbal: 'Gire a la izquierda.', street: 'B', shapeIndex: 1, distanceAlongM: TURN },
    { type: 4, instruction: 'Ha llegado.', verbal: 'Ha llegado a su destino.', street: '', shapeIndex: 2, distanceAlongM: cumDist[2] },
  ],
};
const DEG_PER_M = 0.009 / TURN; // along the east-west leg
const fixBefore = (mBeforeTurn, extra = {}) => ({
  coord: [(TURN - mBeforeTurn) * DEG_PER_M, 0], accuracyM: 5, headingDeg: 90, t: 0, ...extra,
});
const offRoute = (accuracyM) => ({ coord: [0.003, 80 / 111195], accuracyM, headingDeg: 90, t: 0 });

test('announces each stage once', () => {
  const nav = createNavigator(route);
  const stages = [650, 640, 450, 440, 140, 25].map((d) => nav.update(fixBefore(d)).announce?.stage ?? null);
  assert.deepEqual(stages, [null, null, 'far', null, 'near', 'now']);
});

test('reports next maneuver and distance to it', () => {
  const s = createNavigator(route).update(fixBefore(300));
  assert.equal(s.maneuverIndex, 1);
  assert.ok(Math.abs(s.distanceToManeuverM - 300) < 2);
  assert.equal(s.status, 'navigating');
  assert.ok(Math.abs(s.remainingM - (cumDist[2] - TURN + 300)) < 2);
  assert.ok(Math.abs(s.remainingS - 300 * s.remainingM / cumDist[2]) < 0.01);
});

test('skips far stage when starting close', () => {
  const nav = createNavigator(route);
  assert.equal(nav.update(fixBefore(120)).announce.stage, 'near');
  assert.equal(nav.update(fixBefore(110)).announce, null);
});

test('ignores inaccurate fixes', () => {
  const nav = createNavigator(route);
  for (let i = 0; i < 5; i++) assert.equal(nav.update(offRoute(70)).needsReroute, false);
});

test('requests reroute after 3 off-route fixes', () => {
  const nav = createNavigator(route);
  const states = [1, 2, 3].map(() => nav.update(offRoute(10)));
  assert.deepEqual(states.map((s) => s.needsReroute), [false, false, true]);
  assert.equal(states[2].status, 'offroute');
  assert.equal(states[2].announce, null);
});

test('an on-route fix resets the off-route counter', () => {
  const nav = createNavigator(route);
  nav.update(offRoute(10)); nav.update(offRoute(10));
  nav.update(fixBefore(600));
  assert.equal(nav.update(offRoute(10)).needsReroute, false);
});

test('keeps bearing when heading null', () => {
  const s = createNavigator(route).update(fixBefore(300, { headingDeg: null }));
  assert.ok(Math.abs(s.bearingDeg - 90) < 0.5);
});

test('arrives within 25 m and announces arrival once', () => {
  const nav = createNavigator(route);
  const end = coords[2];
  const a = nav.update({ coord: [end[0], end[1] - 20 / 111195], accuracyM: 5, headingDeg: 0, t: 0 });
  assert.equal(a.status, 'arrived');
  assert.equal(a.announce.stage, 'arrive');
  const b = nav.update({ coord: end, accuracyM: 5, headingDeg: 0, t: 0 });
  assert.equal(b.announce, null);
});

test('setRoute clears announced stages', () => {
  const nav = createNavigator(route);
  nav.update(fixBefore(120));
  nav.setRoute(route);
  assert.equal(nav.update(fixBefore(115)).announce.stage, 'near');
});

test('constants match the spec', () => {
  assert.deepEqual(STAGES, { far: 500, near: 150, now: 30 });
  assert.equal(OFF_ROUTE_M, 40);
  assert.equal(ARRIVE_M, 25);
});

// Route that goes ~500 m east and comes back ~500 m west on a parallel line 10 m north.
const N10 = 10 / 111195;
const backCoords = [[0, 0], [0.0045, 0], [0.0045, N10], [0, N10]];
const backCum = cumulativeDistances(backCoords);
const backRoute = {
  coords: backCoords, cumDist: backCum, lengthM: backCum[3], timeS: 120,
  maneuvers: [
    { type: 1, instruction: 'Salga.', verbal: 'Salga.', street: 'A', shapeIndex: 0, distanceAlongM: 0 },
    { type: 13, instruction: 'Dé la vuelta.', verbal: 'Dé la vuelta.', street: 'A', shapeIndex: 1, distanceAlongM: backCum[1] },
    { type: 4, instruction: 'Ha llegado.', verbal: 'Ha llegado.', street: '', shapeIndex: 3, distanceAlongM: backCum[3] },
  ],
};

test('keeps progress on the return leg when the route doubles back', () => {
  const nav = createNavigator(backRoute);
  const step = 0.0045 / 10;
  for (let i = 0; i <= 10; i++) nav.update({ coord: [i * step, 0], accuracyM: 5, headingDeg: 90, t: 0 });
  nav.update({ coord: [0.0045, N10], accuracyM: 5, headingDeg: 270, t: 0 });
  // Midway between both legs, 200 m into the return leg.
  const s = nav.update({ coord: [0.0045 - 0.0018, N10 / 2], accuracyM: 5, headingDeg: 270, t: 0 });
  const expectedRemaining = backCum[3] - (backCum[2] + 200);
  assert.ok(Math.abs(s.remainingM - expectedRemaining) < 15, `remaining ${s.remainingM} vs ${expectedRemaining}`);
});

test('does not arrive when passing near the end early in the route', () => {
  const nav = createNavigator(backRoute);
  // The route start is ~10 m from its end, but almost the whole route is still ahead.
  const s = nav.update({ coord: [0, 0], accuracyM: 5, headingDeg: 90, t: 0 });
  assert.notEqual(s.status, 'arrived');
  assert.equal(s.announce?.stage === 'arrive', false);
});
