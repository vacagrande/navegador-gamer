// "Mundo de bloques": original pixel-art theme (blocky world ambience).
import { pixelSvg } from './pixel.js';

const C = {
  k: '#1b1b1b', s: '#8b8b8b', S: '#c6c6c6', w: '#ffffff', r: '#d1332e', R: '#8e1f1b',
  g: '#4caf3a', G: '#2f7a24', b: '#7a4b23', B: '#4e2f14', y: '#f2c230', Y: '#b8860b',
  u: '#3c6fd8', U: '#21418a', c: '#7fd0ff', o: '#e98b2a', n: '#5a3a1a',
};

// Wraps a 12x12 drawing in an inventory-slot frame (14x14).
function slot(rows) {
  const edge = 'k'.repeat(14);
  return [edge, ...rows.map((r) => `k${r.padEnd(12, '.').slice(0, 12).replace(/\./g, 's')}k`), edge];
}
const icon = (rows) => pixelSvg(slot(rows), C, 4);

const ICONS = {
  food: icon([
    '.....G......', '.....bG.....', '...rrbrr....', '..rrrrrrr...', '.rwrrrrrrr..', '.rwrrrrrrr..',
    '.rrrrrrrrr..', '.rrrrrrrRr..', '..rrrrrRr...', '..rrrrrrr...', '...rr.rr....', '............',
  ]),
  cafe: icon([
    '............', '...w..w.....', '....w..w....', '.SSSSSSSS...', '.SnnnnnnSSS.', '.SnnnnnnS.S.',
    '.SnnnnnnS.S.', '.SnnnnnnSSS.', '.SSSSSSSS...', '..SSSSSS....', '............', '............',
  ]),
  bar: icon([
    '.....bb.....', '.....bb.....', '.....GG.....', '.....GG.....', '....GGGG....', '...GGGGGG...',
    '...GwwwwG...', '...GwYYwG...', '...GwwwwG...', '...GGGGGG...', '...GGGGGG...', '............',
  ]),
  fuel: icon([
    '..RRRR......', '..R..R......', '.rrrrrrrr...', '.rrrrrrrrR..', '.rryyyyrrR..', '.rryrrrrrR..',
    '.rryyyrrrR..', '.rryrrrrrR..', '.rryrrrrrR..', '.rrrrrrrrR..', '..RRRRRRR...', '............',
  ]),
  health: icon([
    '............', '.wwwwwwwwww.', '.wwwwrrwwww.', '.wwwwrrwwww.', '.wwwwrrwwww.', '.wrrrrrrrrw.',
    '.wrrrrrrrrw.', '.wwwwrrwwww.', '.wwwwrrwwww.', '.wwwwrrwwww.', '.wwwwwwwwww.', '............',
  ]),
  parking: icon([
    '............', '.uuuuuuuuuu.', '.uwwwwwwuuu.', '.uwwuuuwwuu.', '.uwwuuuwwuu.', '.uwwwwwwuuu.',
    '.uwwuuuuuuu.', '.uwwuuuuuuu.', '.uwwuuuuuuu.', '.uwwuuuuuuu.', '.uuuuuuuuuu.', '............',
  ]),
  shop: icon([
    '............', '.BBBBBBBBBB.', '.BbbbbbbbbB.', '.BbbbbbbbbB.', '.BBBBYYBBBB.', '.BbbbYYbbbB.',
    '.BbbbbbbbbB.', '.BbbbbbbbbB.', '.BbbbbbbbbB.', '.BBBBBBBBBB.', '............', '............',
  ]),
  bank: icon([
    '............', '....YYYY....', '..YYyyyyYY..', '..YyyYYyyY..', '.YyyYyyyyyY.', '.YyyyYYyyyY.',
    '.YyyyyyYyyY.', '.YyyyYYyyyY.', '..YyyyYyyY..', '..YYyyyyYY..', '....YYYY....', '............',
  ]),
  park: icon([
    '....GGG.....', '...GgggG....', '..GggGggG...', '..GgggggG...', '...GgGgG....', '....GbG.....',
    '.....b......', '.....b......', '.....b......', '...nnbnn....', '..nnnnnnn...', '............',
  ]),
};

// Blocky car seen from above, pointing up (north). 10x14 pixels.
const VEHICLE = pixelSvg([
  '..kkkkkk..', '.kyrrrryk.', '.krrrrrrk.', 'kkcccccckk', 'kkcccccckk', '.krrrrrrk.', '.krrRRrrk.',
  '.krrRRrrk.', '.krrrrrrk.', 'kkcccccckk', '.krrrrrrk.', '.krrrrrrk.', '.kRrrrrRk.', '..kkkkkk..',
], C, 4);

// Deterministic pseudo-random for tile textures.
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function noiseTile(colors, seed, size = 16) {
  const rand = rng(seed);
  const keys = Object.keys(colors);
  const rows = [];
  for (let y = 0; y < size; y++) {
    let row = '';
    for (let x = 0; x < size; x++) row += keys[Math.floor(rand() * keys.length)];
    rows.push(row);
  }
  return pixelSvg(rows, colors, 2);
}

export const blocks = {
  id: 'blocks',
  name: 'Mundo de bloques',
  hud: {
    font: "'Press Start 2P', monospace",
    fontCss: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap',
    bg: '#3b3b3b', fg: '#ffffff', accent: '#f2c230', border: '#1b1b1b',
  },
  palette: {
    background: '#5d9b3f', water: '#3c6fd8', park: '#3f8a2a', building: '#9a9a9a', buildingOutline: '#555555',
    roadMajor: '#a8a8a8', roadMinor: '#8f8f8f', roadCasing: '#4a4a4a', label: '#ffffff', labelHalo: '#2a2a2a',
  },
  mapStyle: { lineCap: 'butt', casingScale: 1.4, labelFont: 'Noto Sans Bold' },
  backgroundPattern: noiseTile({ a: '#5d9b3f', b: '#67a847', c: '#558f39', d: '#6fb24d' }, 7),
  parkPattern: noiseTile({ a: '#3f8a2a', b: '#2f7a24', c: '#4a9a32', d: '#356f22' }, 13),
  waterPattern: noiseTile({ a: '#3c6fd8', b: '#3466cc', c: '#4479e0', d: '#2f5fc2' }, 29),
  routeColor: '#f2c230',
  routeCasing: '#1b1b1b',
  routeWidth: 9,
  routeDash: null,
  vehicleSvg: VEHICLE,
  poiIcons: ICONS,
  voice: {
    far: '¡Atención, aventurero!', near: '¡Prepárate!', now: '¡Ahora!',
    arrive: '¡Llegaste a tu destino! Misión cumplida.', reroute: 'Te saliste del camino. Recalculando ruta.',
    rate: 1.05, pitch: 1.2,
  },
};
