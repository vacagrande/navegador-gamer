// Line glyphs on a 24x24 grid, shared by the vector themes. Each is inner SVG markup.
export const GLYPHS = {
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2.5 2-2.5 7 0 9v9"/>',
  cafe: '<path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 11h2a2 2 0 0 1 0 4h-2M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4"/>',
  bar: '<path d="M4 4h16l-8 9zM12 13v7M8 20h8"/>',
  fuel: '<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M4 21h12M7 7h6v4H7zM15 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
  health: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  parking: '<path d="M7 21V3h6a5 5 0 0 1 0 10H7"/>',
  shop: '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  bank: '<circle cx="12" cy="12" r="9"/><path d="M12 6v12M15 9.5c0-1.5-1.5-2-3-2s-3 .6-3 2 1.5 2 3 2.5 3 1 3 2.5-1.5 2-3 2-3-.5-3-2"/>',
  park: '<path d="M12 2l6 8h-3l4 6H5l4-6H6zM12 16v6"/>',
};

export const WESTERN_GLYPHS = {
  ...GLYPHS,
  food: '<path d="M3 11h18a9 7 0 0 1-18 0zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/>',
  bar: '<path d="M10 2h4v4l2 3v12H8V9l2-3zM8 13h8"/>',
  parking: '<path d="M7 20V11a5 5 0 0 1 10 0v9M5 20h4M15 20h4M8.5 13h1M14.5 13h1M9 9.5h.5M14.5 9.5h.5"/>',
  bank: '<path d="M9 5L8 3h8l-1 2M9 5h6c3 3 5 7 5 10a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5c0-3 2-7 5-10zM12 10v8M14.5 11.5c-.5-1-4-1-4 .7s4 1 4 2.8-3.5 1.5-4 .5"/>',
  shop: '<path d="M3 8h18v12H3zM3 8l2-4h14l2 4M9 12h6"/>',
};
