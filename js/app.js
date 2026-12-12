// App wiring: search → route preview → live navigation. Browser only.
import { getTheme } from './themes/index.js';
import { createMap, applyTheme, setRoute, setVehicle, followCamera, fitRoute } from './map-view.js';
import { searchPlaces } from './search.js';
import { fetchRoute } from './routing.js';
import { createNavigator } from './navigator.js';
import { phraseFor, createSpeaker, subtitleMs } from './voice.js';
import { createSimulator } from './simulator.js';
import { matchCategory, nearbyPlaces } from './categories.js';
import { categoryFor, CATEGORY_LABELS } from './poi.js';
import { haversineM } from './geo.js';
import { nearestStreet, nearestArea } from './location.js';

const PARAMS = new URLSearchParams(location.search);
const SIM = PARAMS.has('sim');
const SIM_SPEED = Number(PARAMS.get('speed')) || 14; // m/s, e.g. ?sim=1&speed=60 to test fast
const SIM_DEFAULT_ORIGIN = [-3.7038, 40.4168]; // only used in simulation mode
const GEO_DENIED = window.__nativeApp
  ? 'Necesito permiso de ubicación para navegar. En el iPhone: Ajustes › Apps › Navegador › Ubicación y elige «Mientras se usa la app».'
  : 'Necesito permiso de ubicación para navegar. En el iPhone: Ajustes › Privacidad y seguridad › Localización › Sitios web de Safari y elige «Al usar la app». Luego recarga la página.';
const GEO_UNAVAILABLE = 'No encuentro tu ubicación ahora. Revisa que la localización esté activada; sigo intentando.';

const $ = (id) => document.getElementById(id);
const speaker = createSpeaker();
const app = {
  theme: getTheme(localStorage.getItem('theme')),
  map: null, mode: 'browse', pos: null, simOrigin: SIM ? SIM_DEFAULT_ORIGIN : null,
  dest: null, route: null, nav: null, sim: null, wakeLock: null, rerouting: false, centered: false,
  reqId: 0, rerouteBlockedUntil: 0,
};
const REROUTE_BACKOFF_MS = 30000;
const WAKE_TIP = 'Para que la pantalla no se apague: Ajustes › Pantalla y brillo › Bloqueo automático › Nunca.';

// ---------- Voice + subtitles ----------
let subTimer = null;
function say(text, opts = {}) {
  speaker.say(text, app.theme.voice, opts);
  if (!app.theme.hud.subtitles || !text) return;
  clearTimeout(subTimer);
  $('subtitle').textContent = text;
  $('subtitle').hidden = false;
  subTimer = setTimeout(() => { $('subtitle').hidden = true; }, subtitleMs(text));
}

// ---------- "Where am I" banner (street + neighbourhood) ----------
const WHERE_EVERY_MS = 2000;
let whereAt = 0;
function updateWhere(coord, force = false) {
  const banner = $('where');
  if (!app.theme.hud.locationBanner || !app.map || !coord) { banner.hidden = true; return; }
  if (!force && Date.now() - whereAt < WHERE_EVERY_MS) return;
  whereAt = Date.now();
  const streets = app.map.querySourceFeatures('openmaptiles', { sourceLayer: 'transportation_name' });
  const places = app.map.querySourceFeatures('openmaptiles', { sourceLayer: 'place' });
  const street = nearestStreet(streets, coord);
  const area = nearestArea(places, coord);
  $('where-street').textContent = street || '';
  $('where-area').textContent = area || '';
  banner.hidden = !street && !area;
}
const browsePitch = () => app.theme.mapStyle?.browsePitch || 0;

// ---------- UI helpers ----------
function showToast(text, retry = null) {
  $('toast-text').textContent = text;
  $('toast-retry').hidden = !retry;
  $('toast-retry').onclick = () => { $('toast').hidden = true; retry(); };
  $('toast').hidden = false;
}
$('toast-close').onclick = () => { $('toast').hidden = true; };

// Small note inside the driving panel: never needs a tap. ms = 0 keeps it until cleared.
let noteTimer = null;
function hudNote(text, ms = 8000) {
  clearTimeout(noteTimer);
  $('hud-note').textContent = text || '';
  $('hud-note').hidden = !text;
  if (text && ms) noteTimer = setTimeout(() => { $('hud-note').hidden = true; }, ms);
}

const shortDist = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${Math.max(10, Math.round(m / 10) * 10)} m`);
function formatEta(s) {
  const min = Math.max(1, Math.round(s / 60));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
}
const ARROWS = {
  2: '↱', 3: '↰', 4: '⚑', 5: '⚑', 6: '⚑', 9: '↗', 10: '→', 11: '↘', 12: '↶', 13: '↶', 14: '↙', 15: '←', 16: '↖',
  18: '↗', 19: '↖', 20: '↗', 21: '↖', 23: '↗', 24: '↖', 26: '⟳', 27: '⟳',
};
const arrowFor = (type) => ARROWS[type] || '↑';

function setPanels(mode) {
  document.body.classList.toggle('navigating', mode === 'nav');
  $('top').hidden = mode === 'nav' || mode === 'arrived';
  $('hud').hidden = mode !== 'nav';
  $('nav-bar').hidden = mode !== 'nav';
  $('route-card').hidden = mode !== 'preview';
  $('arrived-card').hidden = mode !== 'arrived';
  $('btn-detour').hidden = !(SIM && mode === 'nav');
  if (mode !== 'browse') $('place-card').hidden = true;
  if (mode !== 'nav') $('subtitle').hidden = true;
}

// ---------- Themes ----------
async function setTheme(id) {
  console.info('[tema]', id);
  app.theme = getTheme(id);
  localStorage.setItem('theme', app.theme.id);
  const { hud } = app.theme;
  const root = document.documentElement.style;
  root.setProperty('--bg', hud.bg); root.setProperty('--fg', hud.fg);
  root.setProperty('--accent', hud.accent); root.setProperty('--border', hud.border);
  root.setProperty('--font', hud.font);
  $('hud-font').href = hud.fontCss;
  document.body.dataset.theme = app.theme.id;
  document.querySelectorAll('.chip[data-theme]').forEach((c) => c.classList.toggle('active', c.dataset.theme === app.theme.id));
  if (!app.map) return;
  await applyTheme(app.map, app.theme);
  if (app.mode === 'browse') app.map.easeTo({ pitch: browsePitch(), duration: 600 });
  app.map.once('idle', () => updateWhere(app.mode === 'nav' ? app.pos?.coord : origin(), true));
}
document.querySelectorAll('.chip[data-theme]').forEach((c) => { c.onclick = () => setTheme(c.dataset.theme); });

// ---------- Location ----------
const origin = () => (SIM ? app.simOrigin : app.pos && app.pos.coord);

function onGps(p) {
  const fix = { coord: [p.coords.longitude, p.coords.latitude], accuracyM: p.coords.accuracy, headingDeg: p.coords.heading, t: p.timestamp };
  app.pos = fix;
  if (app.gpsLost) { app.gpsLost = false; hudNote(''); }
  if (app.mode === 'nav') return handleFix(fix);
  if (app.map && app.mode === 'browse') {
    setVehicle(app.map, fix.coord, Number.isFinite(fix.headingDeg) ? fix.headingDeg : 0);
    if (!app.centered) { app.centered = true; app.map.jumpTo({ center: fix.coord, zoom: 15, pitch: browsePitch() }); }
    updateWhere(fix.coord);
  }
}
function onGpsError(err) {
  if (app.mode === 'nav' && err.code !== 1) { // e.g. a tunnel: no tap needed while driving
    app.gpsLost = true;
    return hudNote('Sin señal GPS… sigo intentando.', 0);
  }
  if (app.gpsErrorShown === err.code) return; // don't stack the same message
  app.gpsErrorShown = err.code;
  showToast(err.code === 1 ? GEO_DENIED : GEO_UNAVAILABLE);
}
function startGps() {
  if (!('geolocation' in navigator)) return showToast(GEO_DENIED);
  navigator.geolocation.watchPosition(onGps, onGpsError, { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 });
}

// ---------- Search ----------
let searchTimer = null;
async function runSearch() {
  const q = $('q').value;
  const list = $('results');
  try {
    const type = matchCategory(q);
    let places = type ? await nearbyOfType(type) : [];
    if (!places.length) places = await searchPlaces(q, origin() || app.map.getCenter().toArray());
    if (q !== $('q').value) return; // the user kept typing
    list.innerHTML = '';
    if (!q.trim()) { list.hidden = true; return; }
    if (!places.length) {
      list.innerHTML = '<li>Sin resultados</li>';
    }
    for (const place of places) {
      const li = document.createElement('li');
      li.innerHTML = '<div class="label"></div><div class="sub"></div>';
      li.firstChild.textContent = place.label;
      li.lastChild.textContent = place.sublabel;
      li.onclick = () => selectPlace(place);
      list.appendChild(li);
    }
    list.hidden = false;
  } catch {
    showToast('No pude buscar ahora. El servidor de búsqueda no responde.', runSearch);
  }
}

// Nearest places of a type ("farmacia") from the map data around you.
const NEARBY_RADIUS_M = 1500;
async function nearbyOfType(type) {
  const map = app.map;
  const here = origin() || map.getCenter().toArray();
  if (map.getZoom() < 14 || haversineM(map.getCenter().toArray(), here) > NEARBY_RADIUS_M) {
    map.jumpTo({ center: here, zoom: 15 });
    await new Promise((resolve) => { map.once('idle', resolve); setTimeout(resolve, 5000); });
  }
  return nearbyPlaces(map.querySourceFeatures('openmaptiles', { sourceLayer: 'poi' }), here, type);
}

$('q').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 450); });
$('search').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(searchTimer); $('q').blur(); runSearch(); });

function selectPlace(place) {
  $('results').hidden = true;
  $('q').value = place.label;
  $('q').blur();
  app.dest = place;
  computeRoute();
}

// ---------- Place card (tap an icon) ----------
const PLACE_LAYERS = ['poi-icons', 'poi-other'];
const TAP_SLOP_PX = 16;

function placeAt(point) {
  const box = [[point.x - TAP_SLOP_PX, point.y - TAP_SLOP_PX], [point.x + TAP_SLOP_PX, point.y + TAP_SLOP_PX]];
  const hits = app.map.queryRenderedFeatures(box, { layers: PLACE_LAYERS });
  let best = null, bestD = Infinity;
  for (const f of hits) {
    const p = app.map.project(f.geometry.coordinates);
    const d = Math.hypot(p.x - point.x, p.y - point.y);
    if (d < bestD) { best = f; bestD = d; }
  }
  return best;
}

function showPlaceCard(feature) {
  const p = feature.properties || {};
  const coord = feature.geometry.coordinates;
  const type = CATEGORY_LABELS[categoryFor(p)] || 'Lugar';
  const label = p['name:es'] || p.name || type;
  const from = origin();
  $('place-name').textContent = label;
  $('place-type').textContent = from ? `${type} · a ${shortDist(haversineM(from, coord))}` : type;
  $('place-go').onclick = () => { $('place-card').hidden = true; selectPlace({ label, coord }); };
  $('place-card').hidden = false;
}
$('place-close').onclick = () => { $('place-card').hidden = true; };

function onMapClick(e) {
  if (app.mode !== 'browse') return;
  const place = placeAt(e.point);
  if (place) return showPlaceCard(place);
  $('place-card').hidden = true;
  if (SIM) {
    app.simOrigin = e.lngLat.toArray();
    setVehicle(app.map, app.simOrigin, 0);
    updateWhere(app.simOrigin, true);
  }
}

// ---------- Route preview ----------
async function computeRoute() {
  const from = origin();
  if (!from) return showToast('Necesito tu ubicación para calcular la ruta. ' + GEO_UNAVAILABLE);
  app.mode = 'preview';
  setPanels('preview');
  $('route-summary').textContent = 'Calculando ruta…';
  $('route-dest').textContent = app.dest.label;
  $('btn-start').disabled = true;
  const id = ++app.reqId;
  let route;
  try {
    route = await fetchRoute(from, app.dest.coord);
  } catch (e) {
    if (id !== app.reqId) return; // user already moved on
    app.mode = 'browse'; setPanels('browse');
    return showToast(e.message, computeRoute);
  }
  if (id !== app.reqId || app.mode !== 'preview') return; // cancelled while loading
  app.route = route;
  setRoute(app.map, app.route.coords, app.dest.coord);
  fitRoute(app.map, app.route.coords);
  $('route-summary').textContent = `${formatEta(app.route.timeS)} · ${shortDist(app.route.lengthM)}`;
  $('btn-start').disabled = false;
}
$('btn-cancel').onclick = () => { app.reqId++; app.mode = 'browse'; setRoute(app.map, null); setPanels('browse'); };

// ---------- Navigation ----------
async function requestWakeLock() {
  try {
    if (!navigator.wakeLock) throw new Error('unsupported');
    app.wakeLock = await navigator.wakeLock.request('screen');
  } catch {
    // Older iOS home-screen apps can't keep the screen on: tell once how to do it by hand.
    if (!localStorage.getItem('wakeTipShown')) {
      localStorage.setItem('wakeTipShown', '1');
      hudNote(WAKE_TIP, 12000);
    }
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && app.mode === 'nav') requestWakeLock();
});

function startSim(coords) {
  app.sim?.stop();
  app.sim = createSimulator(coords, { speedMps: SIM_SPEED, intervalMs: 1000 });
  app.sim.start(handleFix);
}

$('btn-start').onclick = () => {
  speaker.unlock(); // iOS: speech must start from a tap
  requestWakeLock();
  app.nav = createNavigator(app.route);
  app.mode = 'nav';
  app.rerouteBlockedUntil = 0;
  setPanels('nav');
  say(app.route.maneuvers[0].verbal);
  if (SIM) startSim(app.route.coords);
  else if (app.pos) handleFix(app.pos);
};

function updateHud(s) {
  $('hud-arrow').textContent = arrowFor(s.maneuver.type);
  $('hud-dist').textContent = shortDist(s.distanceToManeuverM);
  $('hud-street').textContent = s.maneuver.street || s.maneuver.instruction;
  $('nav-eta').textContent = `${formatEta(s.remainingS)} · ${shortDist(s.remainingM)}`;
  document.body.classList.toggle('offroute', s.status === 'offroute');
}

function handleFix(fix) {
  if (app.mode !== 'nav') return;
  const s = app.nav.update(fix);
  const shown = s.status === 'offroute' ? fix.coord : s.snapped;
  setVehicle(app.map, shown, s.bearingDeg);
  followCamera(app.map, shown, s.bearingDeg, app.theme.mapStyle?.navPitch);
  updateHud(s);
  updateWhere(shown);
  if (s.announce) {
    const urgent = s.announce.stage === 'now' || s.announce.stage === 'arrive';
    say(phraseFor(app.theme.voice, s.announce), { interrupt: urgent });
  }
  if (s.needsReroute && Date.now() >= app.rerouteBlockedUntil) reroute(fix.coord);
  if (s.status === 'arrived') arrive();
}

async function reroute(from) {
  if (app.rerouting) return;
  app.rerouting = true;
  const id = ++app.reqId;
  say(app.theme.voice.reroute, { interrupt: true });
  try {
    const r = await fetchRoute(from, app.dest.coord);
    if (id !== app.reqId || app.mode !== 'nav') return; // navigation ended meanwhile
    app.route = r;
    app.nav.setRoute(r);
    setRoute(app.map, r.coords, app.dest.coord);
    if (SIM) startSim(r.coords);
  } catch (e) {
    if (id !== app.reqId || app.mode !== 'nav') return;
    console.warn('Reroute failed, keeping old route:', e.message);
    app.rerouteBlockedUntil = Date.now() + REROUTE_BACKOFF_MS; // quiet retry later, no voice loop
    hudNote('Sin conexión: sigo con la ruta anterior.', 10000);
  } finally {
    app.rerouting = false;
  }
}

function endNavigation() {
  app.reqId++; // drop any route still loading
  app.sim?.stop(); app.sim = null;
  hudNote('');
  app.wakeLock?.release?.(); app.wakeLock = null;
  document.body.classList.remove('offroute');
}

function arrive() {
  endNavigation();
  app.mode = 'arrived';
  $('arrived-text').textContent = app.theme.voice.arrive;
  setPanels('arrived');
}

function backToBrowse() {
  endNavigation();
  speaker.cancel();
  app.mode = 'browse';
  setRoute(app.map, null);
  setPanels('browse');
  app.map.easeTo({ pitch: browsePitch(), bearing: 0, zoom: 15, center: origin() || app.map.getCenter() });
  updateWhere(origin(), true);
}
$('btn-stop').onclick = backToBrowse;
$('btn-done').onclick = backToBrowse;
$('btn-detour').onclick = () => app.sim?.detourNow();
$('btn-locate').onclick = () => { const o = origin(); if (o) app.map.easeTo({ center: o, zoom: 16 }); };

// ---------- Boot ----------
async function boot() {
  await setTheme(app.theme.id);
  const start = SIM ? { center: app.simOrigin, zoom: 15, pitch: browsePitch() } : {};
  app.map = await createMap('map', app.theme, start);
  window.__app = app; // handy for debugging in the console
  setPanels('browse');
  app.map.on('click', onMapClick);
  if (SIM) {
    setVehicle(app.map, app.simOrigin, 0);
    app.map.once('idle', () => updateWhere(app.simOrigin, true));
    showToast('Modo simulación: toca el mapa para elegir el punto de partida y busca un destino.');
  } else {
    startGps();
  }
}
boot();
