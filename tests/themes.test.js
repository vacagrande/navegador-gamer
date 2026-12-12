import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, getTheme } from '../js/themes/index.js';
import { buildStyle } from '../js/themes/style.js';
import { POI_CATEGORIES, poiSortKeyExpression } from '../js/poi.js';
import { pixelSvg } from '../js/themes/pixel.js';
import { readFileSync } from 'node:fs';

const NAMES = { blocks: 'Mundo de bloques', cyber: 'Cyberpunk', western: 'Frontera salvaje', city: 'Gran ciudad' };
const LAYER_IDS = ['background', 'water', 'park', 'building', 'road-casing', 'road-minor', 'road-major', 'road-label', 'place-label', 'poi-icons', 'poi-other'];

test('there are exactly the four themes with spec names', () => {
  assert.deepEqual(Object.keys(THEMES).sort(), ['blocks', 'city', 'cyber', 'western']);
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

test('generic places appear only when zoomed in, under the real categories', () => {
  const layers = buildStyle(THEMES.blocks).layers;
  const ids = layers.map((l) => l.id);
  const other = layers.find((l) => l.id === 'poi-other');
  assert.ok(other.minzoom >= 16);
  assert.ok(ids.indexOf('poi-other') < ids.indexOf('poi-icons'), 'real categories win collisions');
  assert.ok(ids.indexOf('road-label') > ids.indexOf('poi-other'));
});

test('place names show from zoom 16', () => {
  const poi = buildStyle(THEMES.blocks).layers.find((l) => l.id === 'poi-icons');
  assert.deepEqual(poi.layout['text-field'].slice(0, 4), ['step', ['zoom'], '', 16]);
});

test('POI icons thin out by importance', () => {
  const poi = buildStyle(THEMES.blocks).layers.find((l) => l.id === 'poi-icons');
  assert.deepEqual(poi.layout['symbol-sort-key'], poiSortKeyExpression());
  assert.ok(poi.layout['icon-padding'] >= 10);
});

test('pixelSvg rejects art with uneven rows', () => {
  assert.throws(() => pixelSvg(['abc', 'ab'], { a: '#000', b: '#fff', c: '#f00' }), /row 1/);
});

test('blocks icons are 16x16 pixel sprites without a slot frame', () => {
  for (const svg of Object.values(THEMES.blocks.poiIcons)) assert.match(svg, /width="64" height="64"/);
});

test('western icons are hand-inked silhouettes, not round badges', () => {
  for (const svg of Object.values(THEMES.western.poiIcons)) {
    assert.ok(!svg.includes('<circle'), 'no badge circle');
    assert.ok(svg.includes('feDisplacementMap'), 'ink wobble filter');
  }
});

test('cyber icons are solid glyphs on a chamfered HUD plate', () => {
  for (const svg of Object.values(THEMES.cyber.poiIcons)) {
    assert.ok(svg.includes('data-plate'), 'HUD plate');
    assert.ok(svg.includes('data-solid'), 'solid glyph layer');
  }
});

test('every icon is well-formed XML (no valueless attributes)', () => {
  for (const theme of Object.values(THEMES)) {
    for (const svg of [...Object.values(theme.poiIcons), theme.vehicleSvg]) {
      const tags = svg.match(/<[a-zA-Z][^>]*>/g);
      for (const tag of tags) {
        const attrs = tag.replace(/^<[a-zA-Z]+/, '').replace(/\/?>$/, '').replace(/[\w:-]+="[^"]*"/g, '').trim();
        assert.equal(attrs, '', `${theme.id}: bad attribute in ${tag.slice(0, 60)}`);
      }
    }
  }
});

test('city icons are flat white silhouettes with a black outline, no disc', () => {
  for (const svg of Object.values(THEMES.city.poiIcons)) {
    assert.ok(!svg.includes('<circle'), 'no disc');
    assert.ok(svg.includes('data-outline'), 'black outline layer');
    assert.ok(svg.includes('fill="#ffffff"'), 'white glyph');
  }
});

test('city theme turns on the game-style extras', () => {
  const c = THEMES.city;
  assert.equal(c.hud.locationBanner, true);
  assert.equal(c.hud.subtitles, true);
  assert.ok(c.mapStyle.browsePitch >= 30, 'tilted map while browsing');
  assert.ok(c.mapStyle.navPitch > 55, 'steeper tilt while driving');
  assert.match(c.destinationColor, /^#/);
});

test('other themes keep the extras off', () => {
  for (const id of ['blocks', 'cyber', 'western']) {
    assert.ok(!THEMES[id].hud.locationBanner && !THEMES[id].hud.subtitles, id);
  }
});

test('every theme has a chip in the theme picker', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of Object.keys(THEMES)) assert.ok(html.includes(`data-theme="${id}"`), `chip for ${id}`);
});
