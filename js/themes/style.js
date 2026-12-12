// Builds a MapLibre style (OpenMapTiles schema via OpenFreeMap) from a theme.
import { poiIconExpression, poiFilter, poiOtherFilter, poiSortKeyExpression } from '../poi.js';

export const TILES_URL = 'https://tiles.openfreemap.org/planet';
export const GLYPHS_URL = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

const MAJOR = ['motorway', 'trunk', 'primary', 'secondary'];
const MINOR = ['tertiary', 'minor', 'service', 'track'];

export function buildStyle(theme) {
  const p = theme.palette;
  const s = theme.mapStyle || {};
  const lineCap = s.lineCap || 'round';
  const font = [s.labelFont || 'Noto Sans Regular'];
  const roadW = (k) => ['interpolate', ['exponential', 1.5], ['zoom'], 12, 0.6 * k, 15, 3 * k, 18, 14 * k];

  const name = ['coalesce', ['get', 'name:es'], ['get', 'name']];
  const poiLayer = (id, minzoom, filter, size) => ({
    id, type: 'symbol', source: 'openmaptiles', 'source-layer': 'poi', minzoom, filter,
    layout: {
      'icon-image': poiIconExpression(),
      'icon-size': size,
      'icon-allow-overlap': false,
      'icon-padding': 12,
      'symbol-sort-key': poiSortKeyExpression(),
      'text-field': ['step', ['zoom'], '', 16, name],
      'text-font': font,
      'text-size': 11,
      'text-offset': [0, 1.6],
      'text-anchor': 'top',
      'text-optional': true,
    },
    paint: { 'text-color': p.label, 'text-halo-color': p.labelHalo, 'text-halo-width': 1.5 },
  });

  const layers = [
    theme.backgroundPattern
      ? { id: 'background', type: 'background', paint: { 'background-color': p.background, 'background-pattern': 'pat-background' } }
      : { id: 'background', type: 'background', paint: { 'background-color': p.background } },
    {
      id: 'park', type: 'fill', source: 'openmaptiles', 'source-layer': 'park',
      paint: theme.parkPattern
        ? { 'fill-pattern': 'pat-park', 'fill-opacity': 0.9 }
        : { 'fill-color': p.park, 'fill-opacity': 0.8 },
    },
    {
      id: 'landcover-green', type: 'fill', source: 'openmaptiles', 'source-layer': 'landcover',
      filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]],
      paint: theme.parkPattern
        ? { 'fill-pattern': 'pat-park', 'fill-opacity': 0.6 }
        : { 'fill-color': p.park, 'fill-opacity': 0.5 },
    },
    {
      id: 'water', type: 'fill', source: 'openmaptiles', 'source-layer': 'water',
      paint: theme.waterPattern ? { 'fill-pattern': 'pat-water' } : { 'fill-color': p.water },
    },
    s.extrudeBuildings
      ? {
        id: 'building', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 14,
        paint: {
          'fill-extrusion-color': p.building,
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 10],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.75,
        },
      }
      : {
        id: 'building', type: 'fill', source: 'openmaptiles', 'source-layer': 'building', minzoom: 14,
        paint: { 'fill-color': p.building, 'fill-outline-color': p.buildingOutline || p.roadCasing },
      },
    {
      id: 'road-casing', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', [...MAJOR, ...MINOR]]],
      layout: { 'line-cap': lineCap, 'line-join': lineCap === 'butt' ? 'miter' : 'round' },
      paint: { 'line-color': p.roadCasing, 'line-width': roadW(s.casingScale || 1.5), 'line-blur': s.glow ? 6 : 0, 'line-opacity': s.glow ? 0.7 : 1 },
    },
    {
      id: 'road-minor', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', MINOR]],
      layout: { 'line-cap': lineCap, 'line-join': lineCap === 'butt' ? 'miter' : 'round' },
      paint: { 'line-color': p.roadMinor, 'line-width': roadW(0.8) },
    },
    {
      id: 'road-major', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', MAJOR]],
      layout: { 'line-cap': lineCap, 'line-join': lineCap === 'butt' ? 'miter' : 'round' },
      paint: { 'line-color': p.roadMajor, 'line-width': roadW(1.1) },
    },
    {
      id: 'place-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place',
      layout: { 'text-field': ['coalesce', ['get', 'name:es'], ['get', 'name']], 'text-font': font, 'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 14, 15] },
      paint: { 'text-color': p.label, 'text-halo-color': p.labelHalo, 'text-halo-width': 2 },
    },
    poiLayer('poi-other', 16, poiOtherFilter(), 0.8),
    poiLayer('poi-icons', 15, poiFilter(), 1),
    {
      id: 'road-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'transportation_name', minzoom: 14,
      layout: { 'symbol-placement': 'line', 'text-field': ['coalesce', ['get', 'name:es'], ['get', 'name']], 'text-font': font, 'text-size': 12 },
      paint: { 'text-color': p.label, 'text-halo-color': p.labelHalo, 'text-halo-width': 1.5 },
    },
  ];

  return {
    version: 8,
    name: theme.name,
    glyphs: GLYPHS_URL,
    sources: { openmaptiles: { type: 'vector', url: TILES_URL } },
    layers,
  };
}
