// "Gran ciudad": sunny open-world crime-city minimap ambience (original design).
import { CYBER_GLYPHS, glyphMarkup } from './glyphs.js';

const RIM = '#14181c';
const WHITE = '#ffffff';
const BLUE = '#3d8bd9', GREEN = '#4caf50', RED = '#e0453a', ORANGE = '#f28c28', YELLOW = '#e8b923';
const PURPLE = '#9b59d0', PINK = '#e0569b', TEAL = '#1fa3a3', GREY = '#7d8790';
const BLIP = {
  food: ORANGE, cafe: ORANGE, bar: PINK, fuel: RED, health: RED, parking: BLUE, shop: YELLOW, bank: GREEN, park: GREEN,
  lodging: PURPLE, clothes: PINK, store: YELLOW, sight: TEAL, school: BLUE, transit: BLUE, sport: GREEN,
  beauty: PINK, worship: PURPLE, other: GREY,
};

// Minimap blip: coloured disc with a dark rim and a white symbol.
function blipIcon(glyph, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<circle cx="32" cy="34" r="27" fill="#000000" fill-opacity="0.35"/>
<circle data-blip="1" cx="32" cy="32" r="26" fill="${color}" stroke="${RIM}" stroke-width="4"/>
<circle cx="32" cy="32" r="21" fill="none" stroke="${WHITE}" stroke-opacity="0.35" stroke-width="1.5"/>
<g transform="translate(16 16) scale(1.333)">${glyphMarkup(glyph, WHITE, color, 2.2)}</g>
</svg>`;
}

// Sports car seen from above, pointing up (north).
const VEHICLE = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="80" viewBox="0 0 44 80">
<g stroke="${RIM}" stroke-width="2" stroke-linejoin="round">
<rect x="3" y="14" width="6" height="14" rx="2" fill="${RIM}"/><rect x="35" y="14" width="6" height="14" rx="2" fill="${RIM}"/>
<rect x="3" y="54" width="6" height="14" rx="2" fill="${RIM}"/><rect x="35" y="54" width="6" height="14" rx="2" fill="${RIM}"/>
<path d="M22 2C33 2 38 8 38 18v46c0 9-6 14-16 14S6 73 6 64V18C6 8 11 2 22 2z" fill="#f2f2f2"/>
<path d="M11 26c6-3 16-3 22 0l-3 11H14z" fill="#2b3a4a"/>
<path d="M14 58h16l2 8c-6 3-14 3-20 0z" fill="#2b3a4a"/>
<path d="M14 40h16v14H14z" fill="#e0453a"/>
<path d="M10 4l4 5M34 4l-4 5" stroke="#ffd54a" stroke-width="3" stroke-linecap="round"/>
</g></svg>`;

export const city = {
  id: 'city',
  name: 'Gran ciudad',
  hud: {
    font: "'Oswald', sans-serif",
    fontCss: 'https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&display=swap',
    bg: 'rgba(12,14,16,0.86)', fg: '#ffffff', accent: '#8fd14f', border: 'rgba(255,255,255,0.18)',
  },
  palette: {
    background: '#2f363c', water: '#2c5a7e', park: '#3e6440', building: '#434b53', buildingOutline: '#2a3036',
    roadMajor: '#eef1f3', roadMinor: '#b4bbc1', roadCasing: '#1c2125', label: '#ffffff', labelHalo: '#1c2125',
  },
  mapStyle: { lineCap: 'round', casingScale: 1.5, labelFont: 'Noto Sans Bold' },
  backgroundPattern: null,
  parkPattern: null,
  routeColor: '#b25cf5',
  routeCasing: '#2a1440',
  routeWidth: 7,
  routeDash: null,
  vehicleSvg: VEHICLE,
  poiIcons: Object.fromEntries(Object.entries(CYBER_GLYPHS).map(([k, g]) => [k, blipIcon(g, BLIP[k])])),
  voice: {
    far: 'Atento:', near: 'Prepárate,', now: '¡Ya!',
    arrive: 'Llegaste. Trabajo terminado.', reroute: 'Te saliste de la ruta. Recalculando el GPS.',
    rate: 1.05, pitch: 1,
  },
};
