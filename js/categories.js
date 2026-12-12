// "Search by type": turns words like "farmacias" into a place type and lists the nearest ones
// from the map data already loaded on screen.
import { categoryFor } from './poi.js';
import { haversineM } from './geo.js';

// Each type matches an OpenMapTiles class, a subclass or one of our icon categories.
const TYPES = {
  restaurant: { label: 'Restaurante', classes: ['restaurant'] },
  food: { label: 'Comida', classes: ['restaurant', 'fast_food'] },
  fastfood: { label: 'Comida rápida', classes: ['fast_food'] },
  cafe: { label: 'Café', classes: ['cafe'] },
  bar: { label: 'Bar', classes: ['bar', 'beer'] },
  fuel: { label: 'Gasolinera', subclasses: ['fuel'] },
  charging: { label: 'Cargador eléctrico', subclasses: ['charging_station'] },
  pharmacy: { label: 'Farmacia', classes: ['pharmacy'] },
  hospital: { label: 'Hospital o clínica', classes: ['hospital'] },
  doctor: { label: 'Médico', classes: ['doctors', 'hospital'] },
  dentist: { label: 'Dentista', classes: ['dentist'] },
  vet: { label: 'Veterinario', classes: ['veterinary'] },
  parking: { label: 'Estacionamiento', classes: ['parking'] },
  supermarket: { label: 'Supermercado', classes: ['grocery'], subclasses: ['supermarket', 'convenience'] },
  store: { label: 'Tienda', categories: ['store', 'clothes', 'shop'] },
  clothes: { label: 'Tienda de ropa', classes: ['clothing_store'] },
  bank: { label: 'Banco', classes: ['bank'] },
  atm: { label: 'Cajero', classes: ['atm'] },
  hotel: { label: 'Hotel', classes: ['lodging'] },
  museum: { label: 'Museo', classes: ['museum'] },
  cinema: { label: 'Cine', classes: ['cinema'] },
  theatre: { label: 'Teatro', classes: ['theatre'] },
  park: { label: 'Parque', classes: ['park'] },
  gym: { label: 'Gimnasio', classes: ['sports_centre', 'fitness_centre', 'yoga', 'boxing'] },
  hair: { label: 'Peluquería', classes: ['hairdresser'] },
  church: { label: 'Iglesia o templo', classes: ['place_of_worship'] },
  school: { label: 'Colegio', classes: ['school'] },
  university: { label: 'Universidad', classes: ['college'] },
  library: { label: 'Biblioteca', subclasses: ['library'] },
  bookshop: { label: 'Librería', subclasses: ['books'] },
  subway: { label: 'Metro', subclasses: ['subway'] },
  train: { label: 'Estación de tren', subclasses: ['station', 'halt'] },
  bakery: { label: 'Panadería', classes: ['bakery'] },
  icecream: { label: 'Heladería', classes: ['ice_cream'] },
  police: { label: 'Policía', classes: ['police'] },
  post: { label: 'Correos', subclasses: ['post_office'] },
  laundry: { label: 'Lavandería', classes: ['laundry'] },
};

// Words people type (already lower-case, without accents, singular) → type.
const WORDS = {
  restaurante: 'restaurant', comida: 'food', 'donde comer': 'food', 'comida rapida': 'fastfood',
  hamburguesa: 'fastfood', hamburgueseria: 'fastfood', pizzeria: 'restaurant',
  cafe: 'cafe', cafeteria: 'cafe',
  bar: 'bar', pub: 'bar', cerveceria: 'bar',
  gasolinera: 'fuel', bencinera: 'fuel', gasolina: 'fuel', combustible: 'fuel', 'estacion de servicio': 'fuel',
  servicentro: 'fuel', cargador: 'charging', electrolinera: 'charging',
  farmacia: 'pharmacy', hospital: 'hospital', clinica: 'hospital', urgencia: 'hospital',
  medico: 'doctor', doctor: 'doctor', consultorio: 'doctor', dentista: 'dentist',
  veterinario: 'vet', veterinaria: 'vet',
  parking: 'parking', estacionamiento: 'parking', aparcamiento: 'parking',
  supermercado: 'supermarket', super: 'supermarket', mercado: 'supermarket', almacen: 'supermarket', minimarket: 'supermarket',
  tienda: 'store', compra: 'store', ropa: 'clothes', 'tienda de ropa': 'clothes',
  banco: 'bank', cajero: 'atm', 'cajero automatico': 'atm',
  hotel: 'hotel', hostal: 'hotel', alojamiento: 'hotel', motel: 'hotel',
  museo: 'museum', cine: 'cinema', teatro: 'theatre', parque: 'park',
  gimnasio: 'gym', gym: 'gym', peluqueria: 'hair', barberia: 'hair',
  iglesia: 'church', templo: 'church', parroquia: 'church',
  colegio: 'school', escuela: 'school', universidad: 'university', biblioteca: 'library', libreria: 'bookshop',
  metro: 'subway', tren: 'train', 'estacion de tren': 'train',
  panaderia: 'bakery', heladeria: 'icecream', helado: 'icecream',
  policia: 'police', comisaria: 'police', correo: 'post', 'oficina de correo': 'post', lavanderia: 'laundry',
};

// Trailing words that add nothing: "farmacias cerca de aquí", "bar más cercano".
const FILLER = new Set(['cerca', 'cercano', 'cercana', 'cercanos', 'cercanas', 'aqui', 'mas', 'de', 'por', 'el', 'la']);

function normalize(text) {
  const words = (text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(Boolean);
  while (words.length && FILLER.has(words[words.length - 1])) words.pop();
  return words;
}

export function matchCategory(query) {
  const words = normalize(query);
  if (!words.length) return null;
  const tries = [
    words,
    words.map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w)),
    words.map((w) => (w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w)),
  ];
  for (const t of tries) {
    const id = WORDS[t.join(' ')];
    if (id) return { id, ...TYPES[id] };
  }
  return null;
}

export function placeMatches(type, props = {}) {
  if (!type) return false;
  return Boolean(type.classes?.includes(props.class) || type.subclasses?.includes(props.subclass)
    || type.categories?.includes(categoryFor(props)));
}

const shortDistance = (m) => (m >= 1000
  ? `${(m / 1000).toFixed(1).replace('.', ',')} km`
  : `${Math.max(10, Math.round(m / 10) * 10)} m`);

// features: GeoJSON-like points from the map tiles. Returns the nearest named matches.
export function nearbyPlaces(features, origin, type, { limit = 8 } = {}) {
  const seen = new Set();
  const out = [];
  for (const f of features || []) {
    if (f.geometry?.type !== 'Point') continue;
    const p = f.properties || {};
    const label = p['name:es'] || p.name;
    if (!label || !placeMatches(type, p)) continue;
    const coord = f.geometry.coordinates;
    const key = `${label}|${coord[0].toFixed(5)}|${coord[1].toFixed(5)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ label, coord, distanceM: haversineM(origin, coord) });
  }
  out.sort((a, b) => a.distanceM - b.distanceM);
  return out.slice(0, limit).map((p) => ({ ...p, sublabel: `${type.label} · ${shortDistance(p.distanceM)}` }));
}
