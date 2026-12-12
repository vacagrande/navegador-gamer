import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  POI_CATEGORIES, CATEGORY_LABELS, categoryFor, poiCategoryExpression, poiIconExpression, poiFilter, poiOtherFilter,
  poiSortKeyExpression,
} from '../js/poi.js';

// Tiny evaluator for the subset of MapLibre expressions poi.js uses.
function evaluate(expr, props) {
  if (!Array.isArray(expr)) return expr;
  const [op, ...a] = expr;
  const ev = (e) => evaluate(e, props);
  switch (op) {
    case 'literal': return a[0];
    case 'get': return props[a[0]] ?? null;
    case 'has': return props[a[0]] !== undefined;
    case '==': return ev(a[0]) === ev(a[1]);
    case '!=': return ev(a[0]) !== ev(a[1]);
    case '!': return !ev(a[0]);
    case 'all': return a.every((e) => ev(e));
    case 'any': return a.some((e) => ev(e));
    case 'in': return ev(a[1]).includes(ev(a[0]));
    case 'concat': return a.map(ev).join('');
    case '+': return a.reduce((t, e) => t + ev(e), 0);
    case '*': return a.reduce((t, e) => t * ev(e), 1);
    case 'coalesce': { for (const e of a) { const v = ev(e); if (v !== null && v !== undefined) return v; } return null; }
    case 'case': {
      for (let i = 0; i + 1 < a.length; i += 2) if (ev(a[i])) return ev(a[i + 1]);
      return ev(a[a.length - 1]);
    }
    case 'match': {
      const input = ev(a[0]);
      for (let i = 1; i + 1 < a.length; i += 2) {
        const labels = Array.isArray(a[i]) ? a[i] : [a[i]];
        if (labels.includes(input)) return ev(a[i + 1]);
      }
      return ev(a[a.length - 1]);
    }
    default: throw new Error(`unsupported op ${op}`);
  }
}

const SAMPLES = [
  { class: 'restaurant', subclass: 'restaurant', name: 'Casa Lucio' },
  { class: 'fast_food', subclass: 'fast_food' },
  { class: 'cafe', subclass: 'cafe' },
  { class: 'beer', subclass: 'pub' },
  { class: 'fuel', subclass: 'fuel' },
  { class: 'pharmacy', subclass: 'pharmacy' },
  { class: 'hospital', subclass: 'clinic' },
  { class: 'parking', subclass: 'parking' },
  { class: 'grocery', subclass: 'supermarket' },
  { class: 'shop', subclass: 'convenience' },
  { class: 'shop', subclass: 'shoes', name: 'Zapatería' },
  { class: 'shop', subclass: 'beauty', name: 'Salón' },
  { class: 'clothing_store', subclass: 'clothes', name: 'Ropa' },
  { class: 'lodging', subclass: 'hotel', name: 'Hotel' },
  { class: 'museum', subclass: 'museum', name: 'Prado' },
  { class: 'school', subclass: 'school' },
  { class: 'railway', subclass: 'subway', name: 'Sol' },
  { class: 'bus', subclass: 'bus_stop', name: 'Parada' },
  { class: 'bus', subclass: 'bus_station', name: 'Estación Sur' },
  { class: 'sports_centre', subclass: 'sports_centre' },
  { class: 'hairdresser', subclass: 'hairdresser' },
  { class: 'place_of_worship', subclass: 'christian', name: 'San Ginés' },
  { class: 'police', subclass: 'police', name: 'Comisaría' },
  { class: 'police', subclass: 'police' },
  { class: 'waste_basket', subclass: 'waste_basket', name: 'Papelera' },
  { class: 'office', subclass: 'lawyer', name: 'Bufete' },
  { class: 'post', subclass: 'post_box', name: 'Buzón' },
  { class: 'post', subclass: 'post_office', name: 'Correos' },
  { class: 'park', subclass: 'park', name: 'Retiro' },
  { class: 'atm', subclass: 'atm' },
];

test('food, drinks and everyday places keep their category', () => {
  assert.equal(categoryFor({ class: 'fast_food' }), 'food');
  assert.equal(categoryFor({ class: 'bakery', subclass: 'bakery' }), 'food');
  assert.equal(categoryFor({ class: 'atm' }), 'bank');
  assert.equal(categoryFor({ class: 'pharmacy' }), 'health');
  assert.equal(categoryFor({ class: 'dentist' }), 'health');
  assert.equal(categoryFor({ class: 'grocery', subclass: 'supermarket' }), 'shop');
  assert.equal(categoryFor({ class: 'shop', subclass: 'convenience' }), 'shop');
});

test('stores, hotels, sights and other common places get their own icon', () => {
  assert.equal(categoryFor({ class: 'shop', subclass: 'shoes' }), 'store');
  assert.equal(categoryFor({ class: 'clothing_store', subclass: 'clothes' }), 'clothes');
  assert.equal(categoryFor({ class: 'lodging', subclass: 'hotel' }), 'lodging');
  assert.equal(categoryFor({ class: 'museum', subclass: 'museum' }), 'sight');
  assert.equal(categoryFor({ class: 'cinema', subclass: 'cinema' }), 'sight');
  assert.equal(categoryFor({ class: 'school', subclass: 'kindergarten' }), 'school');
  assert.equal(categoryFor({ class: 'library', subclass: 'library' }), 'school');
  assert.equal(categoryFor({ class: 'railway', subclass: 'subway' }), 'transit');
  assert.equal(categoryFor({ class: 'bus', subclass: 'bus_station' }), 'transit');
  assert.equal(categoryFor({ class: 'sports_centre', subclass: 'sports_centre' }), 'sport');
  assert.equal(categoryFor({ class: 'hairdresser', subclass: 'hairdresser' }), 'beauty');
  assert.equal(categoryFor({ class: 'shop', subclass: 'beauty' }), 'beauty');
  assert.equal(categoryFor({ class: 'place_of_worship', subclass: 'christian' }), 'worship');
});

test('any other named place gets the generic icon; unnamed ones stay hidden', () => {
  assert.equal(categoryFor({ class: 'police', subclass: 'police', name: 'Comisaría' }), 'other');
  assert.equal(categoryFor({ class: 'post', subclass: 'post_office', name: 'Correos' }), 'other');
  assert.equal(categoryFor({ class: 'police', subclass: 'police' }), null);
});

test('street clutter is never shown, even with a name', () => {
  for (const p of [
    { class: 'waste_basket', subclass: 'waste_basket' }, { class: 'bus', subclass: 'bus_stop' },
    { class: 'bicycle_parking', subclass: 'bicycle_parking' }, { class: 'office', subclass: 'lawyer' },
    { class: 'pitch', subclass: 'soccer' }, { class: 'post', subclass: 'post_box' },
    { class: 'entrance', subclass: 'subway_entrance' }, { class: 'swimming_pool', subclass: 'swimming_pool' },
  ]) assert.equal(categoryFor({ ...p, name: 'X' }), null, `${p.class}/${p.subclass}`);
});

test('every category has a Spanish label', () => {
  for (const c of POI_CATEGORIES) assert.ok(CATEGORY_LABELS[c], `missing label for ${c}`);
  assert.ok(POI_CATEGORIES.includes('other'));
});

test('the map expression picks the same category as categoryFor', () => {
  for (const p of SAMPLES) {
    assert.equal(evaluate(poiCategoryExpression(), p), categoryFor(p) || '', JSON.stringify(p));
  }
});

test('main layer shows real categories; generic layer shows only "other"', () => {
  for (const p of SAMPLES) {
    const cat = categoryFor(p);
    assert.equal(evaluate(poiFilter(), p), Boolean(cat && cat !== 'other'), JSON.stringify(p));
    assert.equal(evaluate(poiOtherFilter(), p), cat === 'other', JSON.stringify(p));
    if (cat) assert.equal(evaluate(poiIconExpression(), p), `poi-${cat}`);
  }
});

test('everyday essentials win the space over shops, whatever their data rank', () => {
  const key = (p) => evaluate(poiSortKeyExpression(), p);
  const restaurant = { class: 'restaurant', subclass: 'restaurant', rank: 400 };
  const pharmacy = { class: 'pharmacy', subclass: 'pharmacy', rank: 450 };
  const shoes = { class: 'shop', subclass: 'shoes', name: 'Z', rank: 32 };
  const hotel = { class: 'lodging', subclass: 'hotel', rank: 300 };
  assert.ok(key(restaurant) < key(shoes));
  assert.ok(key(pharmacy) < key(hotel));
  assert.ok(key(hotel) < key(shoes));
  assert.ok(key({ class: 'restaurant', rank: 10 }) < key(restaurant), 'rank still orders within a tier');
  assert.ok(Number.isFinite(key({ class: 'cafe' })), 'missing rank is handled');
});
