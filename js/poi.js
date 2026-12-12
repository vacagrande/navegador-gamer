// Place categories shown with themed icons, mapped from the OpenMapTiles `poi` layer.
export const POI_CATEGORIES = ['food', 'cafe', 'bar', 'fuel', 'health', 'parking', 'shop', 'bank', 'park'];

const CLASS_TO_CATEGORY = {
  restaurant: 'food', fast_food: 'food', ice_cream: 'food',
  cafe: 'cafe',
  bar: 'bar', beer: 'bar',
  fuel: 'fuel',
  hospital: 'health', pharmacy: 'health', doctors: 'health',
  parking: 'parking',
  grocery: 'shop',
  bank: 'bank', atm: 'bank',
  park: 'park',
};

// Supermarkets sometimes arrive as class "shop"; other shops are too many to show.
const SUBCLASS_TO_CATEGORY = { supermarket: 'shop' };

export function categoryFor({ class: cls, subclass } = {}) {
  return SUBCLASS_TO_CATEGORY[subclass] || CLASS_TO_CATEGORY[cls] || null;
}

export function poiIconExpression() {
  const byClass = ['match', ['get', 'class']];
  for (const [cls, cat] of Object.entries(CLASS_TO_CATEGORY)) byClass.push(cls, `poi-${cat}`);
  byClass.push('');
  const expr = ['match', ['get', 'subclass']];
  for (const [sub, cat] of Object.entries(SUBCLASS_TO_CATEGORY)) expr.push(sub, `poi-${cat}`);
  expr.push(byClass);
  return expr;
}

// MapLibre filter: only features that get an icon.
export function poiFilter() {
  return ['any',
    ['in', ['get', 'class'], ['literal', Object.keys(CLASS_TO_CATEGORY)]],
    ['in', ['get', 'subclass'], ['literal', Object.keys(SUBCLASS_TO_CATEGORY)]]];
}
