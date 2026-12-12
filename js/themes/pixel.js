// Turns ASCII pixel art into an SVG string. '.' = transparent.
export function pixelSvg(rows, colors, scale = 4) {
  const h = rows.length;
  const w = rows[0].length;
  rows.forEach((r, i) => {
    if (r.length !== w) throw new Error(`pixelSvg: row ${i} has ${r.length} pixels, expected ${w}`);
  });
  let rects = '';
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.' || !colors[ch]) return;
      rects += `<rect x="${x * scale}" y="${y * scale}" width="${scale}" height="${scale}" fill="${colors[ch]}"/>`;
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w * scale} ${h * scale}" shape-rendering="crispEdges">${rects}</svg>`;
}
