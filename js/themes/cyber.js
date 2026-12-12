// "Cyberpunk": neon night-city theme (genre ambience, original design).
import { GLYPHS } from './glyphs.js';

const NEON = { food: '#ff2bd6', cafe: '#ffb300', bar: '#ff2bd6', fuel: '#f5ff3b', health: '#ff3b5c', parking: '#00e5ff', shop: '#b14bff', bank: '#3bff9d', park: '#3bff9d' };

function neonIcon(glyph, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
<defs><filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<path d="M10 4h36l6 6v36l-6 6H10l-6-6V10z" fill="#0a0612" stroke="${color}" stroke-width="2" filter="url(#g)"/>
<g transform="translate(14 14) scale(1.17)" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#g)">${glyph}</g>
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
  routeColor: '#f5ff3b',
  routeCasing: '#ff8a00',
  routeWidth: 7,
  routeDash: null,
  vehicleSvg: VEHICLE,
  poiIcons: Object.fromEntries(Object.entries(GLYPHS).map(([k, g]) => [k, neonIcon(g, NEON[k])])),
  voice: {
    far: 'Aviso de sistema:', near: 'Desvío inminente:', now: 'Ejecuta ahora:',
    arrive: 'Destino alcanzado. Conexión finalizada.', reroute: 'Desvío detectado. Recalculando ruta.',
    rate: 1.1, pitch: 0.9,
  },
};
