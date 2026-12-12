// Place categories shown with themed icons, mapped from the OpenMapTiles `poi` layer.
// 'other' is the generic icon for any named place that fits no category.
export const POI_CATEGORIES = [
  'food', 'cafe', 'bar', 'fuel', 'health', 'parking', 'shop', 'bank', 'park',
  'lodging', 'clothes', 'store', 'sight', 'school', 'transit', 'sport', 'beauty', 'worship', 'other',
];

export const CATEGORY_LABELS = {
  food: 'Comida', cafe: 'Café', bar: 'Bar', fuel: 'Gasolinera', health: 'Salud', parking: 'Estacionamiento',
  shop: 'Supermercado', bank: 'Banco o cajero', park: 'Parque', lodging: 'Hotel', clothes: 'Tienda de ropa',
  store: 'Tienda', sight: 'Cultura y turismo', school: 'Educación', transit: 'Transporte', sport: 'Deporte',
  beauty: 'Peluquería y belleza', worship: 'Templo', other: 'Lugar',
};

// Checked first: the subclass is more specific than the class.
const SUBCLASS_TO_CATEGORY = {
  supermarket: 'shop', convenience: 'shop', butcher: 'shop', greengrocer: 'shop',
  beauty: 'beauty', cosmetics: 'beauty', massage: 'beauty',
  bus_station: 'transit', charging_station: 'fuel',
};

// Never shown, whatever their class: street furniture and tiny bits.
const HIDDEN_SUBCLASSES = [
  'bus_stop', 'post_box', 'parcel_locker', 'subway_entrance', 'train_station_entrance',
  'board', 'guidepost', 'map', 'stele', 'artwork',
];

const CLASS_TO_CATEGORY = {
  restaurant: 'food', fast_food: 'food', ice_cream: 'food', bakery: 'food',
  cafe: 'cafe',
  bar: 'bar', beer: 'bar',
  fuel: 'fuel',
  hospital: 'health', pharmacy: 'health', doctors: 'health', dentist: 'health', veterinary: 'health',
  parking: 'parking',
  grocery: 'shop', butcher: 'shop',
  bank: 'bank', atm: 'bank',
  park: 'park',
  lodging: 'lodging',
  clothing_store: 'clothes',
  shop: 'store', alcohol_shop: 'store', music: 'store', bicycle: 'store',
  museum: 'sight', art_gallery: 'sight', attraction: 'sight', monument: 'sight', castle: 'sight',
  theatre: 'sight', cinema: 'sight', zoo: 'sight', aquarium: 'sight',
  school: 'school', college: 'school', library: 'school',
  railway: 'transit',
  sports_centre: 'sport', stadium: 'sport', fitness_centre: 'sport', yoga: 'sport', boxing: 'sport',
  climbing: 'sport', gymnastics: 'sport', athletics: 'sport',
  hairdresser: 'beauty',
  place_of_worship: 'worship',
};

// Never shown, even with a name: clutter that does not help anyone find a place by car.
const HIDDEN_CLASSES = [
  'waste_basket', 'bus', 'gate', 'lift_gate', 'bollard', 'stile', 'entrance', 'bicycle_parking', 'motorcycle_parking',
  'bicycle_rental', 'drinking_water', 'recycling', 'toilets', 'telephone', 'shelter', 'information', 'bench',
  'vending_machine', 'swimming_pool', 'pitch', 'playground', 'garden', 'dog_park', 'picnic_site', 'brownfield',
  'office', 'post',
];

export function categoryFor({ class: cls, subclass, name } = {}) {
  if (SUBCLASS_TO_CATEGORY[subclass]) return SUBCLASS_TO_CATEGORY[subclass];
  if (HIDDEN_SUBCLASSES.includes(subclass)) return null;
  if (CLASS_TO_CATEGORY[cls]) return CLASS_TO_CATEGORY[cls];
  // Named post offices are worth a generic icon even though the "post" class is hidden.
  if (subclass === 'post_office' && name) return 'other';
  if (HIDDEN_CLASSES.includes(cls)) return null;
  return name ? 'other' : null;
}

const matchOn = (prop, table) => {
  const expr = ['match', ['get', prop]];
  for (const [k, v] of Object.entries(table)) expr.push(k, v);
  expr.push('');
  return expr;
};

// MapLibre expression with the same result as categoryFor ('' when hidden).
export function poiCategoryExpression() {
  const bySub = matchOn('subclass', SUBCLASS_TO_CATEGORY);
  const byClass = matchOn('class', CLASS_TO_CATEGORY);
  return ['case',
    ['!=', bySub, ''], bySub,
    ['in', ['get', 'subclass'], ['literal', HIDDEN_SUBCLASSES]], '',
    ['!=', byClass, ''], byClass,
    ['all', ['==', ['get', 'subclass'], 'post_office'], ['has', 'name']], 'other',
    ['in', ['get', 'class'], ['literal', HIDDEN_CLASSES]], '',
    ['has', 'name'], 'other',
    ''];
}

export function poiIconExpression() {
  return ['concat', 'poi-', poiCategoryExpression()];
}

// Main icon layer: every real category.
export function poiFilter() {
  const cat = poiCategoryExpression();
  return ['all', ['!=', cat, ''], ['!=', cat, 'other']];
}

// Generic icon layer: named places without a category (shown only when zoomed in).
export function poiOtherFilter() {
  return ['==', poiCategoryExpression(), 'other'];
}

// Which icons win the space when they collide: everyday essentials first, then places to visit,
// then shops. The data's own rank orders places inside each tier.
const ESSENTIALS = ['food', 'cafe', 'bar', 'fuel', 'health', 'parking', 'shop', 'bank', 'transit'];
const SECONDARY = ['lodging', 'sight', 'park', 'school', 'worship', 'sport', 'beauty', 'clothes'];
const TIER_SPAN = 10000;

export function poiSortKeyExpression() {
  const tier = ['match', poiCategoryExpression(), ESSENTIALS, 0, SECONDARY, 1, 2];
  return ['+', ['*', tier, TIER_SPAN], ['coalesce', ['get', 'rank'], TIER_SPAN - 1]];
}
