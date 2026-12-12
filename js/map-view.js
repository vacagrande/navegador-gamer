// MapLibre glue: themes, route line, vehicle and camera. Browser only.
import { buildStyle } from './themes/style.js';

const maplibregl = globalThis.maplibregl;
const state = { route: null, vehicle: null, destination: null, theme: null };

const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
function loadImage(svg) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = svgUrl(svg);
  });
}

async function addImages(map, theme) {
  const images = { vehicle: theme.vehicleSvg };
  if (theme.backgroundPattern) images['pat-background'] = theme.backgroundPattern;
  if (theme.parkPattern) images['pat-park'] = theme.parkPattern;
  if (theme.waterPattern) images['pat-water'] = theme.waterPattern;
  for (const [cat, svg] of Object.entries(theme.poiIcons)) images[`poi-${cat}`] = svg;
  await Promise.all(Object.entries(images).map(async ([name, svg]) => {
    const img = await loadImage(svg);
    if (map.hasImage(name)) map.removeImage(name);
    map.addImage(name, img, { pixelRatio: 2 });
  }));
}

const lineFeature = (coords) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords || [] }, properties: {} });
const pointFeature = (coord, props = {}) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: coord }, properties: props });
const empty = { type: 'FeatureCollection', features: [] };

function addOverlayLayers(map, theme) {
  map.addSource('route', { type: 'geojson', data: state.route ? lineFeature(state.route) : empty });
  map.addSource('destination', { type: 'geojson', data: state.destination ? pointFeature(state.destination) : empty });
  map.addSource('vehicle', { type: 'geojson', data: state.vehicle ? pointFeature(state.vehicle.coord, { bearing: state.vehicle.bearing }) : empty });
  if (theme.routeCasing) {
    map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': theme.routeCasing, 'line-width': theme.routeWidth + 5 } });
  }
  const routePaint = { 'line-color': theme.routeColor, 'line-width': theme.routeWidth };
  if (theme.routeDash) routePaint['line-dasharray'] = theme.routeDash;
  map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': theme.routeDash ? 'butt' : 'round', 'line-join': 'round' }, paint: routePaint });
  map.addLayer({ id: 'destination', type: 'circle', source: 'destination',
    paint: { 'circle-radius': 10, 'circle-color': theme.destinationColor || theme.routeColor, 'circle-stroke-width': 4,
      'circle-stroke-color': theme.destinationColor ? '#000000' : theme.hud.border } });
  map.addLayer({ id: 'vehicle', type: 'symbol', source: 'vehicle',
    layout: { 'icon-image': 'vehicle', 'icon-size': 1.4, 'icon-rotate': ['get', 'bearing'], 'icon-rotation-alignment': 'map',
      'icon-pitch-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true } });
}

export function applyTheme(map, theme) {
  state.theme = theme;
  return new Promise((resolve) => {
    map.once('style.load', async () => {
      await addImages(map, theme);
      addOverlayLayers(map, theme);
      resolve();
    });
    map.setStyle(buildStyle(theme), { diff: false });
  });
}

export async function createMap(container, theme, { center = [0, 20], zoom = 2, pitch = 0 } = {}) {
  const map = new maplibregl.Map({ container, style: buildStyle(theme), center, zoom, pitch, attributionControl: { compact: true } });
  await new Promise((resolve) => map.once('style.load', resolve));
  state.theme = theme;
  await addImages(map, theme);
  addOverlayLayers(map, theme);
  return map;
}

export function setRoute(map, coords, destination = null) {
  state.route = coords;
  state.destination = destination;
  map.getSource('route')?.setData(coords ? lineFeature(coords) : empty);
  map.getSource('destination')?.setData(destination ? pointFeature(destination) : empty);
}

export function setVehicle(map, coord, bearingDeg = 0) {
  state.vehicle = { coord, bearing: bearingDeg };
  map.getSource('vehicle')?.setData(pointFeature(coord, { bearing: bearingDeg }));
}

export function followCamera(map, coord, bearingDeg, pitch = 55) {
  map.easeTo({ center: coord, bearing: bearingDeg, pitch, zoom: 17, duration: 900, offset: [0, 140] });
}

export function fitRoute(map, coords) {
  const b = coords.reduce((acc, c) => acc.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
  map.fitBounds(b, { padding: { top: 120, bottom: 260, left: 40, right: 40 }, pitch: 0, bearing: 0, duration: 800, maxZoom: 17 });
}
