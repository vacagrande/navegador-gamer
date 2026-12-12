// "Mundo de bloques": original pixel-art theme (blocky world ambience).
import { pixelSvg } from './pixel.js';

const C = {
  k: '#1b1b1b', w: '#ffffff', i: '#d9d9d9', s: '#9a9a9a', S: '#5f5f5f',
  r: '#e0392f', R: '#9c1f1a', p: '#ff8a80',
  g: '#5bbf3a', G: '#2f7a24', l: '#8fe06a',
  b: '#8a5a2b', B: '#553414', t: '#b9834a', n: '#6b3f1c',
  y: '#f7d038', Y: '#c9941a', e: '#fff3a0',
  u: '#3f76e4', U: '#2a4fa8', c: '#7fd0ff',
};

// 16x16 item sprites: dark outline, highlight top-left, shadow bottom-right.
const icon = (rows) => pixelSvg(rows, C, 4);

const ICONS = {
  food: icon([ // apple
    '................', '.........kk.....', '........kbk.kkk.', '........kbkkglk.',
    '...kkkk.kbkgggk.', '..krrrrkkbkkkk..', '.krpprrrrrrrrk..', '.krpwrrrrrrrrRk.',
    '.krprrrrrrrrrRk.', '.krrrrrrrrrrrRk.', '.krrrrrrrrrrRRk.', '.krrrrrrrrrrRRk.',
    '..krrrrrrrrRRk..', '..kRrrrrrrRRRk..', '...kRRRkkRRRk...', '....kkk..kkk....',
  ]),
  cafe: icon([ // steaming mug
    '................', '....i..i..i.....', '...i..i..i......', '....i..i..i.....',
    '................', '.kkkkkkkkkkk....', '.kwnnnnnnnwkkk..', '.kwwwwwwwwwkiik.',
    '.kwwwwwwwwikkik.', '.kwwwwwwwwik.kik', '.kwwwwwwwwikkik.', '.kwwwwwwwiikiik.',
    '.kwwwwwwiiikkk..', '.kiwwwwiiiik....', '..kkkkkkkkkk....', '................',
  ]),
  bar: icon([ // foamy mug
    '................', '...www.ww.......', '..wwwwwwwww.....', '.kwwwwwwwwwk....',
    '.kwwewwwwewkkk..', '.kyyyyyyyyykyyk.', '.kyeyyyyyyYk.kyk', '.kyeyyyyyyYk.kyk',
    '.kyeyyyyyyYk.kyk', '.kyeyyyyyyYkkyk.', '.kyeyyyyyyYkyk..', '.kyyyyyyyYYkk...',
    '.kyyyyyyYYYk....', '.kYYYYYYYYYk....', '..kkkkkkkkk.....', '................',
  ]),
  fuel: icon([ // fuel can
    '................', '....kkkkk.......', '....ksssk..kk...', '..kkkkkkkkkkik..',
    '.krrrrrrrrrkkk..', '.krpprrrrrrrRk..', '.krprryyyyrrRk..', '.krprryrrrrrRk..',
    '.krprryyyrrrRk..', '.krprryrrrrrRk..', '.krprryrrrrrRk..', '.krrrrrrrrrrRk..',
    '.krrrrrrrrrRRk..', '.kRRRRRRRRRRRk..', '..kkkkkkkkkkk...', '................',
  ]),
  health: icon([ // heart with a white cross
    '................', '..kkkk....kkkk..', '.krrrrk..krrrrk.', 'krpprrrkkrrrrrRk',
    'krpwrrrrrrrrrrRk', 'krprrrrwwrrrrrRk', 'krrrrrrwwrrrrrRk', 'krrrrwwwwwwrrrRk',
    '.krrrwwwwwwrrRk.', '.krrrrrwwrrrrRk.', '..krrrrwwrrrRk..', '...krrrrrrrRk...',
    '....krrrrrRk....', '.....krrrRk.....', '......krRk......', '.......kk.......',
  ]),
  parking: icon([ // sign on a post
    '..kkkkkkkkkkkk..', '.kuuuuuuuuuuuUk.', '.kuwwwwwwwuuuUk.', '.kuwwuuuuwwuuUk.',
    '.kuwwuuuuwwuuUk.', '.kuwwuuuuwwuuUk.', '.kuwwwwwwwuuuUk.', '.kuwwuuuuuuuuUk.',
    '.kuwwuuuuuuuuUk.', '.kuwwuuuuuuuuUk.', '.kuUUUUUUUUUUUk.', '..kkkkkkkkkkkk..',
    '......ksSk......', '......ksSk......', '......ksSk......', '......kkkk......',
  ]),
  shop: icon([ // wooden chest
    '................', '................', '..kkkkkkkkkkkk..', '.kbtttttttttbBk.',
    '.kbttttttttttBk.', '.kbbbbbbbbbbbBk.', '.kkkkkkiikkkkkk.', '.kbtttkiSkttbBk.',
    '.kbttttkkttttBk.', '.kbtttttttttbBk.', '.kbtttttttttbBk.', '.kbtttttttttbBk.',
    '.kbbbbbbbbbbbBk.', '.kBBBBBBBBBBBBk.', '..kkkkkkkkkkkk..', '................',
  ]),
  bank: icon([ // gold bars
    '................', '................', '................', '......kkkkkk....',
    '.....keeeeyYk...', '....keyyyyYYk...', '....kyyyyyYYk...', '....kkkkkkkkk...',
    '.kkkkkkk.kkkkkk.', 'keeeeyYkkeeeeyYk', 'keyyyYYkkeyyyYYk', 'kyyyyYYkkyyyyYYk',
    'kkkkkkkkkkkkkkkk', '................', '................', '................',
  ]),
  park: icon([ // blocky tree
    '....kkkkkkkk....', '...kllgggggGk...', '..klllggggggGk..', '.kllggggggggGGk.',
    '.klgggggggggGGk.', '.kggggglggggGGk.', '.kgggggggggGGGk.', '.kgGgggggGgGGGk.',
    '..kGGGGGGGGGGk..', '...kkkkbBkkkk...', '......kbBk......', '......kbBk......',
    '......kbBk......', '.....kkbBkk.....', '....kGgbBgGk....', '....kkkkkkkk....',
  ]),
  lodging: icon([ // bed
    '................', '................', '................', '................',
    '.kk.............', '.kbk............', '.kbkkkkkkkkkkkk.', '.kbkwwwkrrrrrrrk',
    '.kbkwwiprrrrrrRk', '.kbkkkkkrrrrrrRk', '.kbbbbbbbbbbbbbk', '.kBBBBBBBBBBBBBk',
    '.kbk.........kbk', '.kkk.........kkk', '................', '................',
  ]),
  clothes: icon([ // tunic
    '................', '....kkk..kkk....', '..kkuuukkuuukk..', '.kuuuuuwwuuuuuk.',
    'kuuuuuuuuuuuuuUk', 'kucuuuuuuuuuuUUk', 'kkkcuuuuuuuuuUkk', '..kcuuuuuuuuuUk.',
    '..kcuuuuuuuuuUk.', '..kcuuuuuuuuuUk.', '..kuuuuuuuuuuUk.', '..kuuuuuuuuuUUk.',
    '..kUUUUUUUUUUUk.', '..kkkkkkkkkkkkk.', '................', '................',
  ]),
  store: icon([ // green trading gem
    '................', '................', '.....kkkkkk.....', '....kllllggk....',
    '...kllwlgggGk...', '..kllwlggggGGk..', '.kllllggggggGGk.', '.kgggggggggGGGk.',
    '.kggggggggGGGGk.', '..kgggggggGGGk..', '...kggggGGGGk...', '....kgggGGGk....',
    '.....kgGGGk.....', '......kkkk......', '................', '................',
  ]),
  sight: icon([ // framed painting
    '................', '.kkkkkkkkkkkkkk.', '.kbbbbbbbbbbbbk.', '.kbccccccccyybk.',
    '.kbccccccccyybk.', '.kbccccccccccbk.', '.kbccclllccccbk.', '.kbcclllllcclbk.',
    '.kbgllllgglllbk.', '.kbggggggggggbk.', '.kbGGgggGGgggbk.', '.kbbbbbbbbbbbbk.',
    '.kkkkkkkkkkkkkk.', '................', '................', '................',
  ]),
  school: icon([ // book
    '................', '..kkkkkkkkkkk...', '..krrrrrrrrrRk..', '..krpprrrrrrRk..',
    '..krprryyyyrRk..', '..krprrrrrrrRk..', '..krprrrrrrrRk..', '..krprrrrrrrRk..',
    '..krprrrrrrrRk..', '..krrrrrrrrrRk..', '..kRRRRRRRRRRk..', '..kwwwwwwwwwwk..',
    '..kiiiiiiiiiik..', '...kkkkkkkkkkk..', '................', '................',
  ]),
  transit: icon([ // cart on rails
    '................', '................', '................', '................',
    'kkkkkkkkkkkkkkkk', 'kiiiiiiiiiiiissk', '.kissssssssssSk.', '.kssssssssssSSk.',
    '..kssssssssSSk..', '..kSSSSSSSSSSk..', '..kkkkkkkkkkkk..', '...kSSk..kSSk...',
    'bbbkkkkbbkkkkbbb', 'SSSSSSSSSSSSSSSS', '.b...b...b...b..', '................',
  ]),
  sport: icon([ // iron dumbbell
    '................', '................', '................', '................',
    '................', '.kkk........kkk.', 'kSiSk......kSiSk', 'kSiSkkkkkkkkSiSk',
    'kSiSiiiiiiiiSiSk', 'kSSSkkkkkkkkSSSk', 'kSSSk......kSSSk', '.kkk........kkk.',
    '................', '................', '................', '................',
  ]),
  beauty: icon([ // scissors
    '..k..........k..', '..kk........kk..', '..kik......kik..', '...kik....kik...',
    '....kik..kik....', '.....kikkik.....', '.....kSSSSk.....', '....kSk..kSk....',
    '...kSk....kSk...', '.krrrrk..krrrrk.', '.kr..rk..kr..rk.', '.kr..rk..kr..rk.',
    '.krrrrk..krrrrk.', '..kkkk....kkkk..', '................', '................',
  ]),
  worship: icon([ // golden bell
    '.......kk.......', '......kYYk......', '.....kyyyYk.....', '....keyyyyYk....',
    '....keyyyyYk....', '...keyyyyyyYk...', '...keyyyyyyYk...', '...keyyyyyyYk...',
    '..keyyyyyyyyYk..', '..kyyyyyyyyYYk..', '.kyyyyyyyyyyYYk.', '.kkkkkkkkkkkkkk.',
    '......kYYk......', '.......kk.......', '................', '................',
  ]),
  other: icon([ // wooden sign
    '................', '................', '................', '..kkkkkkkkkkkk..',
    '..ktttttttttbk..', '..ktnnnnnnntbk..', '..ktttttttttbk..', '..ktnnnnntttbk..',
    '..kbbbbbbbbbbk..', '..kkkkkbBkkkkk..', '......kbBk......', '......kbBk......',
    '......kbBk......', '.....kkbBkk.....', '....kgGgGgGk....', '....kkkkkkkk....',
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
