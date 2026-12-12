// "Gran ciudad": open-world city minimap ambience (original design, no game assets).
import { CYBER_GLYPHS, glyphMarkup, haloMarkup } from './glyphs.js';

const RIM = '#14181c';
const WHITE = '#ffffff';
const BLACK = '#000000';

// Minimap-style marker: flat white silhouette with a thick black outline, straight on the map.
function flatIcon(glyph) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<g transform="translate(8 8) scale(2)">
<g data-outline="1">${haloMarkup(glyph, BLACK, 3.2)}</g>
${glyphMarkup(glyph, WHITE, BLACK, 2.2)}
</g></svg>`;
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
    bg: 'rgba(0,0,0,0.72)', fg: '#ffffff', accent: '#8fd14f', border: 'transparent',
    locationBanner: true, subtitles: true,
  },
  palette: {
    background: '#34414a', water: '#22435a', park: '#2f5638', building: '#3d4b55', buildingOutline: '#2b363e',
    roadMajor: '#e9edef', roadMinor: '#a3afb6', roadCasing: '#1b2328', label: '#ffffff', labelHalo: '#11171b',
  },
  mapStyle: { lineCap: 'round', casingScale: 1.5, labelFont: 'Noto Sans Bold', browsePitch: 45, navPitch: 60 },
  backgroundPattern: null,
  parkPattern: null,
  routeColor: '#b25cf5',
  routeCasing: '#2a1440',
  routeWidth: 7,
  routeDash: null,
  destinationColor: '#f5c400',
  vehicleSvg: VEHICLE,
  poiIcons: Object.fromEntries(Object.entries(CYBER_GLYPHS).map(([k, g]) => [k, flatIcon(g)])),
  voice: {
    far: 'Atento:', near: 'Prepárate,', now: '¡Ya!',
    arrive: 'Llegaste. Trabajo terminado.', reroute: 'Te saliste de la ruta. Recalculando el GPS.',
    rate: 1.05, pitch: 1,
  },
};
