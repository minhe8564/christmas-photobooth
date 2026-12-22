// All six graphics share a 3 × 2 sheet. Register each one against the
// nose, in a local coordinate system where the face is 100 units wide.
const pieces = {
  0: { cell: 0, anchor: [298, 526], width: 205, preview: 214 },
  2: { cell: 1, anchor: [254, 322], width: 282, preview: 210 },
  6: { cell: 2, anchor: [260, 145], width: 171, preview: 200 },
  7: { cell: 3, anchor: [250, 435], width: 228, preview: 200 },
  8: { cell: 5, anchor: [265, 240], width: 316, preview: 200 },
};
const sheet = document.createElement("canvas");
sheet.width = 1536;
sheet.height = 1024;
const ctx = sheet.getContext("2d");
const source = new Image();
source.onload = () => {
  ctx.drawImage(source, 0, 0);
  // The soft white matte extends into the facial openings. Discard the
  // low-opacity floor and preserve fine transitions at fabric edges.
  const pixels = ctx.getImageData(0, 0, sheet.width, sheet.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const alpha = Math.min(1, Math.max(0, (data[i + 3] - 187) / 61));
    // Remove reflected white at the edge before blending onto dark hair.
    if (alpha > 0 && alpha < 1) {
      const coverage = 0.25 + 0.75 * alpha;
      for (let k = i; k < i + 3; k++) {
        data[k] = 255 - (255 - data[k]) / coverage;
      }
    }
    data[i + 3] = 255 * alpha * alpha * (3 - 2 * alpha);
  }
  ctx.putImageData(pixels, 0, 0);
};
source.src = "./holiday.webp";

function draw(c, cell, x, y, width, height) {
  c.drawImage(
    sheet,
    (cell % 3) * 512,
    Math.floor(cell / 3) * 512,
    512,
    512,
    x,
    y,
    width,
    height,
  );
}
export function costume(c, id, preview) {
  const {
    cell,
    anchor: [x, y],
    width,
    preview: size,
  } = pieces[id];
  if (preview) {
    draw(c, cell, -size / 2, -size / 2, size, size);
    return;
  }
  const height = id === 8 ? width * 1.12 : width;
  draw(c, cell, (-x * width) / 512, (-y * height) / 512, width, height);
}
export function shortcake(c) {
  draw(c, 4, -256, -256, 512, 512);
}
