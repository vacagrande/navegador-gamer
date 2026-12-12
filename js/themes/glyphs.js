// Icon shapes on a 24x24 grid for the vector themes.
// Each glyph: f = filled shapes, l = lines, c = cut-outs (drawn in the background colour),
// cl = cut-out lines. All are SVG path "d" strings.

// Angular, straight-edged HUD symbols.
export const CYBER_GLYPHS = {
  food: { f: ['M2 11h20l-3 9H5z'], l: ['M9 2l2 8', 'M14 2l-1 8'] }, // noodle bowl
  cafe: { f: ['M5 7h11v9l-3 4H8l-3-4z'], l: ['M16 9h4v5h-4'] },
  bar: { f: ['M3 3h18l-7 9v6h4v3H6v-3h4v-6z'] },
  fuel: { f: ['M4 3h10v18H4z', 'M16 8l4 3v8h-3v-6h-1z'], c: ['M6 5h6v5H6z'] },
  health: { f: ['M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'] },
  parking: { f: ['M6 3h9l4 4v5l-4 4h-5v5H6z'], c: ['M10 7h4l1 1v3l-1 1h-4z'] },
  shop: { f: ['M3 8h18l-2 13H5z'], l: ['M8 8V4h8v4'] },
  bank: { f: ['M2 6h20v12H2z'], c: ['M2 9h20v2H2z', 'M5 14h5v2H5z'] }, // credit chip
  park: { f: ['M12 1l6 8h-3l5 7h-6v6h-4v-6H4l5-7H6z'] },
  lodging: { f: ['M2 6h3v9h17v5h-3v-2H5v2H2z', 'M6 10h5v3H6z', 'M12 9h7l3 3v1H12z'] }, // bed
  clothes: { f: ['M8 3l4 2 4-2 6 5-3 4-2-2v12H7V10l-2 2-3-4z'] }, // shirt
  store: { f: ['M3 3h9l9 9-9 9-9-9z'], c: ['M6 6h3v3H6z'] }, // price tag
  sight: { f: ['M12 5l10 7-10 7L2 12z'], c: ['M10 10h4v4h-4z'] }, // eye
  school: { f: ['M3 4h8l1 1 1-1h8v16h-8l-1 1-1-1H3z'], c: ['M11.500 6h1v13h-1z'] }, // book
  transit: { // train front
    f: ['M6 2h12l2 3v13l-2 2H6l-2-2V5z', 'M6 21h3l-1 2H5z', 'M15 21h3l1 2h-3z'],
    c: ['M7 5h10v6H7z', 'M7 15h2v2H7z', 'M15 15h2v2h-2z'],
  },
  sport: { f: ['M2 8h3v8H2z', 'M5 6h3v12H5z', 'M16 6h3v12h-3z', 'M19 8h3v8h-3z', 'M8 11h8v2H8z'] }, // dumbbell
  beauty: { l: ['M6 3l10 13', 'M18 3L8 16'], f: ['M3 16h6v6H3z', 'M15 16h6v6h-6z'], c: ['M5 18h2v2H5z', 'M17 18h2v2h-2z'] },
  worship: { f: ['M11 2h2v2l5 3v8l3 3v2H3v-2l3-3V7l5-3z', 'M10 21h4v2h-4z'] }, // bell
  other: { f: ['M12 2l8 10-8 10-8-10z'], c: ['M12 8l3 4-3 4-3-4z'] }, // waypoint
};

// Hand-drawn frontier silhouettes.
export const WESTERN_GLYPHS = {
  food: { // cooking pot with steam
    f: ['M2 9h20v3h-1.500c0 5-3.500 8-8.500 8s-8.500-3-8.500-8H2z', 'M6 19l-1 3h2l1-2z', 'M18 19l1 3h-2l-1-2z'],
    l: ['M9 6c0-1.500 1.500-1.500 1.500-3.500', 'M14 6c0-1.500 1.500-1.500 1.500-3.500'],
  },
  cafe: { // camp kettle
    f: ['M7 8h9l2 13H5z', 'M9 5h5v3H9z', 'M6 12L2 9l1-1.500 3.500 2z'],
    l: ['M16 10c5 0 5 7 1 8'],
  },
  bar: { f: ['M8 2h3v5l2 3v11H6V10l2-3z', 'M15 13h6l-1 8h-4z'], c: ['M7 13h5v4H7z'] }, // bottle and glass
  fuel: { // oil barrel with a drop mark
    f: ['M6 2h12c2 4 2 16 0 20H6C4 18 4 6 6 2z'],
    c: ['M12 7c2 2.500 3 4.200 3 5.800a3 3 0 0 1-6 0c0-1.600 1-3.300 3-5.800z'],
    cl: ['M5.500 5h13', 'M5.500 19h13'],
  },
  health: { // doctor's bag
    f: ['M3 9h18v12H3z', 'M8 9V5h8v4h-2V7h-4v2z'],
    c: ['M11 11h2v3h3v2h-3v3h-2v-3H8v-2h3z'],
  },
  parking: { f: ['M5 21V11a7 7 0 0 1 14 0v10h-4V11a3 3 0 0 0-6 0v10z'] }, // horseshoe
  shop: { // false-front general store
    f: ['M2 22V9h2V4h16v5h2v13h-8v-7h-4v7z'],
    c: ['M5 11h3v4H5z', 'M16 11h3v4h-3z', 'M7 6h10v1.500H7z'],
  },
  bank: { // money sack
    f: ['M9 2h6l-1.500 3.500c4 2 6.500 6 6.500 10.500a4.500 4.500 0 0 1-4.500 5h-7a4.500 4.500 0 0 1-4.500-5c0-4.500 2.500-8.500 6.500-10.500z'],
    cl: ['M12 9.500v9', 'M14.500 11.500c-1-1.200-5-1-5 1s5 1 5 3-4 2-5 .500'],
  },
  park: { f: ['M12 1l5 7h-3l5 6h-4l5 6H4l5-6H5l5-6H7z', 'M11 20h2v3h-2z'] }, // pine
  lodging: { f: ['M2 8h2v6h18v7h-2v-3H4v3H2z', 'M5 10h5v3H5z', 'M11 11h11v2H11z'] }, // inn bed
  clothes: { // cowboy hat
    f: ['M2 15c2 2 18 2 20 0-1 3-4 4-10 4S3 18 2 15z', 'M7 15c0-5 1-9 3-9l2 1 2-1c2 0 3 4 3 9-3 1-7 1-10 0z'],
  },
  store: { f: ['M3 5h18v15H3z'], c: ['M5.500 7.500h9L5.500 15z', 'M18.500 9.500v8h-9z'] }, // supply crate with a brace
  sight: { f: ['M2 15l14-8 2 4-14 8z', 'M17 6l3-2 2 4-3 2z'], l: ['M10 15l-3 7', 'M10 15l3 7'] }, // spyglass
  school: { // open book
    f: ['M2 5c4-1 7 0 9.500 2v14C9 19 6 18 2 19z', 'M22 5c-4-1-7 0-9.500 2v14c2.500-2 5.500-3 9.500-2z'],
  },
  transit: { // steam engine
    f: ['M3 8h4V4h3v4h4V6h7v11H3z', 'M1 17l2-4v4z',
      'M4 19a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0z', 'M15 19a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0z'],
    c: ['M15 8h4v4h-4z'],
  },
  sport: { l: ['M12 4c6 0 9 2 9 4.500S18 13 12 13 3 11 3 8.500 6 4 12 4z', 'M10 13c-1 3 1 5-2 9'] }, // lasso
  beauty: { // scissors
    l: ['M7 2l9 13', 'M17 2L8 15'],
    f: ['M4 18.500a3 3 0 1 0 6 0a3 3 0 1 0-6 0z', 'M14 18.500a3 3 0 1 0 6 0a3 3 0 1 0-6 0z'],
    c: ['M5.800 18.500a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0-2.400 0z', 'M15.800 18.500a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0-2.400 0z'],
  },
  worship: { f: ['M11 1h2v3h3v2h-3v2l6 5v9h-5v-5h-4v5H5v-9l6-5V6H8V4h3z'] }, // chapel
  other: { f: ['M11 3h2v19h-2z', 'M4 5h12l3 2.500-3 2.500H4z', 'M20 12H8l-3 2.500 3 2.500h12z'] }, // signpost
};

const paths = (list, attrs) => (list || []).map((d) => `<path d="${d}" ${attrs}/>`).join('');

// Renders a glyph in `ink`; cut-outs use `paper`. `lineWidth` is in grid units.
export function glyphMarkup(glyph, ink, paper, lineWidth = 2) {
  return paths(glyph.f, `fill="${ink}"`)
    + paths(glyph.l, `fill="none" stroke="${ink}" stroke-width="${lineWidth}" stroke-linecap="round" stroke-linejoin="round"`)
    + paths(glyph.c, `fill="${paper}"`)
    + paths(glyph.cl, `fill="none" stroke="${paper}" stroke-width="${lineWidth * 0.6}" stroke-linecap="round"`);
}

// Same outline in one flat colour, used as a halo behind the glyph.
export function haloMarkup(glyph, color, extra = 3) {
  return paths(glyph.f, `fill="${color}" stroke="${color}" stroke-width="${extra}" stroke-linejoin="round"`)
    + paths(glyph.l, `fill="none" stroke="${color}" stroke-width="${2 + extra}" stroke-linecap="round" stroke-linejoin="round"`);
}
