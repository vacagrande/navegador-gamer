// "Where am I": nearest street and neighbourhood names from map tile features.
import { haversineM } from './geo.js';

const STREET_MAX_M = 40;
const AREA_MAX_M = 1500;
const NEIGHBOURHOOD = ['neighbourhood', 'quarter', 'suburb'];
const SETTLEMENT = ['city', 'town', 'village', 'hamlet'];

const nameOf = (p = {}) => p['name:es'] || p.name || '';
const M_PER_DEG = 111320;

// Distance in metres from a point to segment a-b (local flat projection, fine at street scale).
function segmentM(p, a, b) {
  const kx = Math.cos((p[1] * Math.PI) / 180) * M_PER_DEG;
  const ax = (a[0] - p[0]) * kx, ay = (a[1] - p[1]) * M_PER_DEG;
  const bx = (b[0] - p[0]) * kx, by = (b[1] - p[1]) * M_PER_DEG;
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
  return Math.hypot(ax + dx * t, ay + dy * t);
}

function linesOf(geometry) {
  if (geometry?.type === 'LineString') return [geometry.coordinates];
  if (geometry?.type === 'MultiLineString') return geometry.coordinates;
  return [];
}

export function nearestStreet(features, point, maxM = STREET_MAX_M) {
  let best = null, bestD = maxM;
  for (const f of features) {
    const name = nameOf(f.properties);
    if (!name) continue;
    for (const line of linesOf(f.geometry)) {
      for (let i = 0; i < line.length - 1; i++) {
        const d = segmentM(point, line[i], line[i + 1]);
        if (d <= bestD) { best = name; bestD = d; }
      }
    }
  }
  return best;
}

function nearestOfClass(features, point, classes, maxM) {
  let best = null, bestD = maxM;
  for (const f of features) {
    const p = f.properties || {};
    if (f.geometry?.type !== 'Point' || !classes.includes(p.class) || !nameOf(p)) continue;
    const d = haversineM(point, f.geometry.coordinates);
    if (d <= bestD) { best = nameOf(p); bestD = d; }
  }
  return best;
}

export function nearestArea(features, point) {
  return nearestOfClass(features, point, NEIGHBOURHOOD, AREA_MAX_M)
    || nearestOfClass(features, point, SETTLEMENT, Infinity);
}
