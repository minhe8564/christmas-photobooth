// All coordinates are relative to the nose, with a face width of 100.
const pieces = {
  0: { name: "hat", bounds: [-96, -158, 176, 115], preview: 190 },
  2: { name: "tree", bounds: [-158, -172, 316, 303], preview: 205 },
  6: { name: "beard", bounds: [-68, -16, 136, 135], preview: 160 },
  7: { name: "antler", bounds: [24, -161, 100, 100], preview: 100 },
  8: { name: "snowman", bounds: [-103, -155, 206, 357], preview: 132 },
};

// Keep the original silhouette at full resolution. Blend broad areas of
// colour into a softer palette so fibres and glossy highlights recede.
function stylize(image, name) {
  const layer = document.createElement("canvas");
  const w = (layer.width = image.naturalWidth);
  const h = (layer.height = image.naturalHeight);
  const ctx = layer.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const original = ctx.getImageData(0, 0, w, h);
  const small = document.createElement("canvas");
  small.width = Math.round(w / 10);
  small.height = Math.round(h / 10);
  const brush = small.getContext("2d");
  brush.imageSmoothingQuality = "high";
  brush.drawImage(image, 0, 0, small.width, small.height);
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(small, 0, 0, w, h);
  const smooth = ctx.getImageData(0, 0, w, h).data;
  const pixels = original.data;
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const r = smooth[i],
      g = smooth[i + 1],
      b = smooth[i + 2];
    const light = (r + g + b) / 3;
    let color;
    if (name === "antler")
      color = [120 + light * 0.5, 66 + light * 0.56, 36 + light * 0.58];
    else if (name === "tree" && g >= r * 0.85 && (light < 107 || g > r))
      color = [14 + light * 0.36, 63 + light * 0.55, 48 + light * 0.35];
    else if (name === "tree" && g > r * 0.46)
      color = [255, 155 + light * 0.26, 60 + light * 0.29];
    else if (r > g * 1.48 && name !== "beard")
      color = [167 + r * 0.3, 14 + g * 0.54, 33 + b * 0.48];
    else if (light < 100 && name === "snowman") color = [54, 46, 48];
    else color = [166 + light * 0.37, 154 + light * 0.39, 143 + light * 0.42];
    for (let k = 0; k < 3; k++)
      pixels[i + k] = color[k] * 0.84 + pixels[i + k] * 0.16;
  }
  ctx.putImageData(original, 0, 0);
  if (name === "beard") {
    ctx.scale(w / 512, h / 512);
    ctx.globalCompositeOperation = "destination-out";
    ctx.filter = "blur(5px)";
    ctx.beginPath();
    ctx.moveTo(140, 133);
    ctx.bezierCurveTo(170, 126, 208, 111, 256, 114);
    ctx.bezierCurveTo(304, 111, 342, 126, 372, 133);
    ctx.bezierCurveTo(338, 223, 174, 223, 140, 133);
    ctx.fill();
  }
  return layer;
}

function load(name) {
  const image = new Image();
  image.src = "./" + name + ".webp";
  return image.decode().then(() => stylize(image, name));
}
for (const piece of Object.values(pieces))
  load(piece.name).then((layer) => (piece.layer = layer));
let cake;
load("cake").then((layer) => (cake = layer));
export function costume(c, id, preview) {
  const { layer, bounds, preview: width } = pieces[id];
  if (!layer) return;
  if (id === 7) {
    // Attach to each temple independently. Nothing spans the forehead.
    if (preview) c.translate(0, 108);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.drawImage(layer, ...bounds);
      c.restore();
    }
    return;
  }
  if (preview) {
    const height = (width * layer.height) / layer.width;
    c.drawImage(layer, -width / 2, -height / 2, width, height);
  } else {
    if (id === 0) c.rotate(-0.09);
    c.drawImage(layer, ...bounds);
  }
}
export function shortcake(c) {
  if (cake) c.drawImage(cake, -256, -190, 512, 440);
}
