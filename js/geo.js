// Geometry helpers. Coordinates are always [lon, lat].

const EARTH_R = 6371008.8;
const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;

export function decodePolyline(encoded, precision = 6) {
  const factor = 10 ** precision;
  const coords = [];
  let index = 0, lat = 0, lon = 0;
  const next = () => {
    let result = 0, shift = 0, b;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (index < encoded.length) {
    lat += next();
    lon += next();
    coords.push([lon / factor, lat / factor]);
  }
  return coords;
}

export function haversineM(a, b) {
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function bearingDeg(a, b) {
  const φ1 = toRad(a[1]), φ2 = toRad(b[1]);
  const Δλ = toRad(b[0] - a[0]);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function cumulativeDistances(coords) {
  const out = [0];
  for (let i = 1; i < coords.length; i++) out.push(out[i - 1] + haversineM(coords[i - 1], coords[i]));
  return out;
}

// Nearest point on the polyline, using a local equirectangular projection per segment.
// Optional window {fromM, toM} only accepts matches within that stretch of the route.
export function projectOntoRoute(point, coords, cumDist, window = null) {
  let best = null;
  for (let i = 0; i < coords.length - 1; i++) {
    if (window && (cumDist[i + 1] < window.fromM || cumDist[i] > window.toM)) continue;
    const a = coords[i], b = coords[i + 1];
    const kx = Math.cos(toRad(point[1]));
    const ax = a[0] * kx, ay = a[1], bx = b[0] * kx, by = b[1];
    const px = point[0] * kx, py = point[1];
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    const proj = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const d = haversineM(point, proj);
    const along = cumDist[i] + haversineM(a, proj);
    if (window && (along < window.fromM || along > window.toM)) continue;
    if (!best || d < best.distanceFromRouteM) {
      best = { index: i, point: proj, distanceFromRouteM: d, distanceAlongM: along };
    }
  }
  if (!best) {
    if (window) return null; // nothing in that stretch
    return { index: 0, point: coords[0], distanceFromRouteM: haversineM(point, coords[0]), distanceAlongM: 0 };
  }
  return best;
}
