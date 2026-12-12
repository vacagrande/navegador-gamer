// Fake GPS that drives along a route, for testing without leaving the desk.
import { cumulativeDistances, bearingDeg } from './geo.js';

const M_PER_DEG_LAT = 111195;
const DETOUR_FIXES = 5;
const DETOUR_M = 80;

function pointAt(coords, cum, d) {
  let i = 0;
  while (i < cum.length - 2 && cum[i + 1] < d) i++;
  const segLen = cum[i + 1] - cum[i] || 1;
  const t = Math.min(1, Math.max(0, (d - cum[i]) / segLen));
  const a = coords[i], b = coords[i + 1];
  return { coord: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], heading: bearingDeg(a, b) };
}

// Moves a point `meters` towards `bearing` degrees.
function offset(coord, bearing, meters) {
  const r = (bearing * Math.PI) / 180;
  const dLat = (meters * Math.cos(r)) / M_PER_DEG_LAT;
  const dLon = (meters * Math.sin(r)) / (M_PER_DEG_LAT * Math.cos((coord[1] * Math.PI) / 180));
  return [coord[0] + dLon, coord[1] + dLat];
}

const detoured = (fix) => ({ ...fix, coord: offset(fix.coord, (fix.headingDeg + 270) % 360, DETOUR_M) });

export function simulatedFixes(coords, { speedMps = 14, intervalMs = 1000, detourAtM = null } = {}) {
  const cum = cumulativeDistances(coords);
  const total = cum[cum.length - 1];
  const step = (speedMps * intervalMs) / 1000;
  const fixes = [];
  let detourLeft = DETOUR_FIXES;
  for (let d = 0, i = 0; d < total; d += step, i++) {
    const { coord, heading } = pointAt(coords, cum, d);
    let fix = { coord, accuracyM: 5, headingDeg: heading, t: i * intervalMs };
    if (detourAtM !== null && d >= detourAtM && detourLeft > 0) { fix = detoured(fix); detourLeft--; }
    fixes.push(fix);
  }
  const last = coords[coords.length - 1];
  fixes.push({ coord: last, accuracyM: 5, headingDeg: fixes.at(-1)?.headingDeg ?? 0, t: fixes.length * intervalMs });
  return fixes;
}

// Plays fixes in real time. detourNow() pushes the next 5 fixes off the route.
export function createSimulator(coords, { speedMps = 14, intervalMs = 1000 } = {}) {
  const fixes = simulatedFixes(coords, { speedMps, intervalMs });
  let timer = null, i = 0, detourLeft = 0;
  return {
    start(onFix) {
      timer = setInterval(() => {
        if (i >= fixes.length) { clearInterval(timer); return; }
        let fix = { ...fixes[i++], t: Date.now() };
        if (detourLeft > 0) { fix = detoured(fix); detourLeft--; }
        onFix(fix);
      }, intervalMs);
    },
    stop() { clearInterval(timer); timer = null; },
    detourNow() { detourLeft = DETOUR_FIXES; },
  };
}
