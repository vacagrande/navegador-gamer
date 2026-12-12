// Valhalla routing client (FOSSGIS public server).
import { decodePolyline, cumulativeDistances } from './geo.js';

export const VALHALLA_URL = 'https://valhalla1.openstreetmap.de/route';

export class RoutingError extends Error {
  constructor(message) { super(message); this.name = 'RoutingError'; }
}

const NO_ROUTE = 'No encontré una ruta en auto hasta ahí.';
const TIMEOUT = 'El servidor de rutas no responde. Reintenta en un momento.';
const GENERIC = 'No pude calcular la ruta. Reintenta en un momento.';

export function parseValhalla(json) {
  const trip = json && json.trip;
  if (!trip || !trip.legs || !trip.legs.length) {
    const noPath = json && [171, 442, 443].includes(json.error_code);
    throw new RoutingError(noPath ? NO_ROUTE : GENERIC);
  }
  const leg = trip.legs[0];
  const coords = decodePolyline(leg.shape, 6);
  const cumDist = cumulativeDistances(coords);
  const maneuvers = leg.maneuvers.map((m) => ({
    type: m.type,
    instruction: m.instruction,
    verbal: m.verbal_pre_transition_instruction ?? m.instruction,
    street: (m.street_names && m.street_names[0]) || '',
    shapeIndex: m.begin_shape_index,
    distanceAlongM: cumDist[m.begin_shape_index],
  }));
  return { coords, cumDist, lengthM: trip.summary.length * 1000, timeS: trip.summary.time, maneuvers };
}

export async function fetchRoute(from, to, { timeoutMs = 10000 } = {}) {
  const query = {
    locations: [{ lat: from[1], lon: from[0] }, { lat: to[1], lon: to[0] }],
    costing: 'auto',
    directions_options: { language: 'es-ES', units: 'kilometers' },
  };
  const url = `${VALHALLA_URL}?json=${encodeURIComponent(JSON.stringify(query))}`;
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  } catch (e) {
    throw new RoutingError(e && (e.name === 'TimeoutError' || e.name === 'AbortError') ? TIMEOUT : GENERIC);
  }
  let json;
  try { json = await res.json(); } catch { throw new RoutingError(GENERIC); }
  return parseValhalla(json);
}
