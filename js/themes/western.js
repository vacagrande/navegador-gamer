// "Frontera salvaje": old paper-map western theme (original design).
import { WESTERN_GLYPHS } from './glyphs.js';

const INK = '#3b2612';

function badge(glyph) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
<circle cx="28" cy="28" r="25" fill="#ecdcb4" stroke="${INK}" stroke-width="2.5"/>
<circle cx="28" cy="28" r="21" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2"/>
<g transform="translate(14 14) scale(1.17)" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${glyph}</g>
</svg>`;
}

// Stagecoach with two horses, seen from above, pointing up (north).
const VEHICLE = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="84" viewBox="0 0 48 84">
<g fill="${INK}" stroke="#ecdcb4" stroke-width="1.5">
<ellipse cx="16" cy="14" rx="5" ry="11"/><ellipse cx="32" cy="14" rx="5" ry="11"/>
<circle cx="16" cy="4" r="3"/><circle cx="32" cy="4" r="3"/>
<path d="M24 24v10" stroke="${INK}" stroke-width="3"/>
<rect x="6" y="36" width="6" height="12" rx="2"/><rect x="36" y="36" width="6" height="12" rx="2"/>
<rect x="6" y="66" width="6" height="12" rx="2"/><rect x="36" y="66" width="6" height="12" rx="2"/>
<rect x="11" y="34" width="26" height="46" rx="4" fill="#7a4b23"/>
<rect x="15" y="40" width="18" height="34" rx="2" fill="#a0522d"/>
</g></svg>`;

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function parchment(size = 96) {
  const rand = rng(42);
  let specks = '';
  for (let i = 0; i < 70; i++) {
    const x = (rand() * size).toFixed(1), y = (rand() * size).toFixed(1), r = (rand() * 1.4 + 0.3).toFixed(1);
    const o = (rand() * 0.18 + 0.04).toFixed(2);
    specks += `<circle cx="${x}" cy="${y}" r="${r}" fill="#6b4a22" opacity="${o}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#e6d3a3"/>${specks}</svg>`;
}

export const western = {
  id: 'western',
  name: 'Frontera salvaje',
  hud: {
    font: "'Rye', serif",
    fontCss: 'https://fonts.googleapis.com/css2?family=Rye&display=swap',
    bg: '#ecdcb4', fg: '#3b2612', accent: '#a3261c', border: '#3b2612',
  },
  palette: {
    background: '#e6d3a3', water: '#8fa3a8', park: '#a7b48a', building: '#d8c08e', buildingOutline: '#8a6a3c',
    roadMajor: '#5a3a1a', roadMinor: '#8a6a3c', roadCasing: '#e6d3a3', label: '#3b2612', labelHalo: '#ecdcb4',
  },
  mapStyle: { lineCap: 'round', casingScale: 1.6, labelFont: 'Noto Sans Italic' },
  backgroundPattern: parchment(),
  parkPattern: null,
  routeColor: '#a3261c',
  routeCasing: null,
  routeWidth: 6,
  routeDash: [2, 1.5],
  vehicleSvg: VEHICLE,
  poiIcons: Object.fromEntries(Object.entries(WESTERN_GLYPHS).map(([k, g]) => [k, badge(g)])),
  voice: {
    far: 'Forastero,', near: 'Atento, vaquero,', now: '¡Ahora!',
    arrive: 'Llegaste, forastero. Fin del camino.', reroute: 'Te desviaste del sendero. Buscando otro camino.',
    rate: 0.95, pitch: 0.8,
  },
};
