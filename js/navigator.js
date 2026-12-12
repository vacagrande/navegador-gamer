// Turn-by-turn navigation state machine. Pure: feed it GPS fixes, it says
// where you are on the route, what is next, and when to speak.
import { projectOntoRoute, haversineM, bearingDeg } from './geo.js';

export const STAGES = { far: 500, near: 150, now: 30 };
export const OFF_ROUTE_M = 40;
export const OFF_ROUTE_FIXES = 3;
export const MAX_ACCURACY_M = 50;
export const ARRIVE_M = 25;
export const ARRIVE_REMAINING_M = 60; // also require being near the end *along the route*
const WINDOW_BACK_M = 50;
const WINDOW_AHEAD_M = 300;

const STAGE_ORDER = ['far', 'near', 'now']; // largest threshold first

export function createNavigator(initialRoute) {
  let route, announced, offCount, arrivedAnnounced, lastBearing, lastAlong;

  function setRoute(r) {
    route = r;
    announced = new Map(); // maneuverIndex -> Set(stage)
    offCount = 0;
    arrivedAnnounced = false;
    lastAlong = 0;
  }
  setRoute(initialRoute);
  lastBearing = 0;

  function nextManeuverIndex(along) {
    const ms = route.maneuvers;
    for (let i = 0; i < ms.length; i++) if (ms[i].distanceAlongM > along) return i;
    return ms.length - 1;
  }

  function pickStage(index, distance) {
    const isLast = index === route.maneuvers.length - 1;
    const applicable = STAGE_ORDER.filter((s) => STAGES[s] >= distance && !(isLast && s === 'now'));
    if (!applicable.length) return null;
    const done = announced.get(index) || new Set();
    const smallest = applicable[applicable.length - 1];
    if (done.has(smallest)) return null;
    applicable.forEach((s) => done.add(s));
    announced.set(index, done);
    return smallest;
  }

  function update(fix) {
    const { coords, cumDist, timeS } = route;
    const total = cumDist[cumDist.length - 1];
    // Match near where we were last, so routes that double back don't confuse progress.
    let proj = projectOntoRoute(fix.coord, coords, cumDist, { fromM: lastAlong - WINDOW_BACK_M, toM: lastAlong + WINDOW_AHEAD_M });
    if (!proj || proj.distanceFromRouteM > OFF_ROUTE_M) {
      const global = projectOntoRoute(fix.coord, coords, cumDist);
      if (!proj || global.distanceFromRouteM < proj.distanceFromRouteM) proj = global;
    }
    const accurate = fix.accuracyM <= MAX_ACCURACY_M;
    if (accurate) lastAlong = proj.distanceAlongM;

    let status = 'navigating';
    let needsReroute = false;
    if (accurate && proj.distanceFromRouteM > OFF_ROUTE_M) {
      status = 'offroute';
      offCount += 1;
      if (offCount >= OFF_ROUTE_FIXES) { needsReroute = true; offCount = 0; }
    } else if (accurate) {
      offCount = 0;
    }

    if (Number.isFinite(fix.headingDeg)) lastBearing = fix.headingDeg;
    else if (proj.index < coords.length - 1) lastBearing = bearingDeg(coords[proj.index], coords[proj.index + 1]);

    const along = proj.distanceAlongM;
    const maneuverIndex = nextManeuverIndex(along);
    const maneuver = route.maneuvers[maneuverIndex];
    const distanceToManeuverM = Math.max(0, maneuver.distanceAlongM - along);
    const remainingM = Math.max(0, total - along);

    let announce = null;
    if (status !== 'offroute' && remainingM <= ARRIVE_REMAINING_M && haversineM(fix.coord, coords[coords.length - 1]) <= ARRIVE_M) {
      status = 'arrived';
      if (!arrivedAnnounced) {
        arrivedAnnounced = true;
        announce = { stage: 'arrive', maneuver, distanceM: 0 };
      }
    } else if (status === 'navigating') {
      const stage = pickStage(maneuverIndex, distanceToManeuverM);
      if (stage) announce = { stage, maneuver, distanceM: distanceToManeuverM };
    }

    return {
      status,
      maneuverIndex,
      maneuver,
      distanceToManeuverM,
      remainingM,
      remainingS: total > 0 ? (timeS * remainingM) / total : 0,
      snapped: proj.point,
      bearingDeg: lastBearing,
      announce,
      needsReroute,
    };
  }

  return { update, setRoute };
}
