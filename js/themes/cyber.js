// "Cyberpunk": neon night-city theme (genre ambience, original design).
import { CYBER_GLYPHS, glyphMarkup } from './glyphs.js';

const PLATE = '#0b0b10';
const YELLOW = '#fcee0a', CYAN = '#00e5ff', RED = '#ff3b5c', MAGENTA = '#ff2bd6', GREEN = '#3bff9d';
const LAVENDER = '#b8a9ff';
const NEON = {
  food: YELLOW, cafe: YELLOW, bar: MAGENTA, fuel: CYAN, health: RED, parking: CYAN, shop: YELLOW, bank: GREEN, park: GREEN,
  lodging: MAGENTA, clothes: MAGENTA, store: YELLOW, sight: CYAN, school: CYAN, transit: CYAN, sport: GREEN,
  beauty: MAGENTA, worship: YELLOW, other: LAVENDER,
};

// HUD marker: dark chamfered plate, bright edge, solid angular symbol.
function hudIcon(glyph, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<defs><filter id="g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<path data-plate="1" d="M14 5h45v45l-9 9H5V14z" fill="${PLATE}" fill-opacity="0.94" stroke="${color}" stroke-width="2.5" filter="url(#g)"/>
<path d="M5 14V5h9z" fill="${color}"/>
<path d="M36 59h14l9-9v-6" fill="none" stroke="${color}" stroke-width="5" stroke-opacity="0.55"/>
<g data-solid="1" transform="translate(14 14) scale(1.5)" filter="url(#g)">${glyphMarkup(glyph, color, PLATE, 2.2)}</g>
</svg>`;
}

const VEHICLE = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="72" viewBox="0 0 56 72">
<defs><filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g filter="url(#g)" stroke-linejoin="round">
<path d="M28 4L48 30L44 66L28 58L12 66L8 30Z" fill="#0a0612" stroke="#00e5ff" stroke-width="3"/>
<path d="M28 14L40 32L28 28L16 32Z" fill="#ff2bd6" stroke="#ff2bd6" stroke-width="1.5"/>
<path d="M16 50h24" stroke="#f5ff3b" stroke-width="3"/>
</g></svg>`;

export const cyber = {
  id: 'cyber',
  name: 'Cyberpunk',
  hud: {
    font: "'Orbitron', sans-serif",
    fontCss: 'https://fonts.googleapis.com/css2?family=Orbitron:wght@500;800&display=swap',
    bg: 'rgba(10,6,18,0.92)', fg: '#e8faff', accent: '#00e5ff', border: '#ff2bd6',
  },
  palette: {
    background: '#07060d', water: '#0b1d3a', park: '#0d2b1f', building: '#3a0f4d', buildingOutline: '#ff2bd6',
    roadMajor: '#ff2bd6', roadMinor: '#00b8d4', roadCasing: '#ff2bd6', label: '#bff7ff', labelHalo: '#07060d',
  },
  mapStyle: { lineCap: 'round', casingScale: 3, glow: true, extrudeBuildings: true },
  backgroundPattern: null,
  parkPattern: null,
  routeColor: '#fcee0a',
  routeCasing: '#ff8a00',
  routeWidth: 7,
  routeDash: null,
  vehicleSvg: VEHICLE,
  poiIcons: Object.fromEntries(Object.entries(CYBER_GLYPHS).map(([k, g]) => [k, hudIcon(g, NEON[k])])),
  voice: {
    far: 'Aviso de sistema:', near: 'Desvío inminente:', now: 'Ejecuta ahora:',
    arrive: 'Destino alcanzado. Conexión finalizada.', reroute: 'Desvío detectado. Recalculando ruta.',
    rate: 1.1, pitch: 0.9,
  },
};
