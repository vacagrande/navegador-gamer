import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, getTheme } from '../js/themes/index.js';
import { buildStyle } from '../js/themes/style.js';
import { POI_CATEGORIES } from '../js/poi.js';
import { pixelSvg } from '../js/themes/pixel.js';

const NAMES = { blocks: 'Mundo de bloques', cyber: 'Cyberpunk', western: 'Frontera salvaje' };
const LAYER_IDS = ['background', 'water', 'park', 'building', 'road-casing', 'road-minor', 'road-major', 'road-label', 'place-label', 'poi-icons'];

test('there are exactly the three themes with spec names', () => {
  assert.deepEqual(Object.keys(THEMES).sort(), ['blocks', 'cyber', 'western']);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    assert.equal(t.name, NAMES[id]);
  }
});

test('getTheme falls back to blocks', () => assert.equal(getTheme('nope').id, 'blocks'));

for (const theme of Object.values(THEMES)) {
  test(`${theme.id}: has one svg icon per POI category and a vehicle`, () => {
    assert.deepEqual(Object.keys(theme.poiIcons).sort(), [...POI_CATEGORIES].sort());
    for (const svg of [...Object.values(theme.poiIcons), theme.vehicleSvg]) assert.ok(svg.startsWith('<svg'));
  });

  test(`${theme.id}: voice has all lines`, () => {
    for (const k of ['far', 'near', 'now', 'arrive', 'reroute']) assert.ok(theme.voice[k].length > 0);
    assert.ok(theme.voice.rate > 0 && theme.voice.pitch > 0);
  });

  test(`${theme.id}: buildStyle has required layers, sources and glyphs`, () => {
    const style = buildStyle(theme);
    const ids = style.layers.map((l) => l.id);
    assert.equal(new Set(ids).size, ids.length, 'layer ids unique');
    for (const id of LAYER_IDS) assert.ok(ids.includes(id), `missing ${id}`);
    assert.equal(style.sources.openmaptiles.url, 'https://tiles.openfreemap.org/planet');
    assert.equal(style.glyphs, 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf');
    const json = JSON.stringify(style);
    if (theme.backgroundPattern) assert.ok(json.includes('"pat-background"'));
    if (theme.parkPattern) assert.ok(json.includes('"pat-park"'));
  });
}

test('pixelSvg draws one rect per non-transparent pixel', () => {
  const svg = pixelSvg(['ab', '.a'], { a: '#000', b: '#fff' }, 2);
  assert.equal(svg.match(/<rect/g).length, 3);
  assert.ok(svg.includes('crispEdges'));
});

test('road labels are placed before POI icons so icons never hide street names', () => {
  const ids = buildStyle(THEMES.blocks).layers.map((l) => l.id);
  assert.ok(ids.indexOf('road-label') > ids.indexOf('poi-icons'));
});

test('POI icons thin out by importance', () => {
  const poi = buildStyle(THEMES.blocks).layers.find((l) => l.id === 'poi-icons');
  assert.deepEqual(poi.layout['symbol-sort-key'], ['get', 'rank']);
  assert.ok(poi.layout['icon-padding'] >= 10);
});
