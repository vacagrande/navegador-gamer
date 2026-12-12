// Photon (komoot) geocoding client.
export const PHOTON_URL = 'https://photon.komoot.io/api/';

export function parsePhoton(json) {
  const features = (json && json.features) || [];
  return features.slice(0, 6).map((f) => {
    const p = f.properties || {};
    const street = [p.street, p.housenumber].filter(Boolean).join(' ');
    const label = p.name || street || p.city || 'Lugar sin nombre';
    const sub = [p.name ? street : '', p.city, p.state].filter(Boolean);
    return { label, sublabel: [...new Set(sub)].filter((s) => s !== label).join(', '), coord: f.geometry.coordinates };
  });
}

export async function searchPlaces(query, near, { timeoutMs = 10000 } = {}) {
  const q = (query || '').trim();
  if (!q) return [];
  const params = new URLSearchParams({ q, limit: '6' });
  if (near) { params.set('lon', String(near[0])); params.set('lat', String(near[1])); }
  const res = await fetch(`${PHOTON_URL}?${params}`, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error('No pude buscar ahora. Reintenta en un momento.');
  return parsePhoton(await res.json());
}
