// Like the other filters, these use a local face width of 100.
function gradient(c, x, y, dx, dy, ...colors) {
  const paint = c.createLinearGradient(x, y, dx, dy);
  colors.forEach((color, i) =>
    paint.addColorStop(i / (colors.length - 1), color),
  );
  return paint;
}
function shape(c, d, paint) {
  c.fillStyle = paint;
  c.fill(new Path2D(d));
}
function dot(c, x, y, r, paint) {
  c.fillStyle = paint;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fill();
}
function tree(c) {
  // Separate evergreen tiers keep the lower branches close to the cheeks.
  c.beginPath();
  c.ellipse(0, -9, 70, 83, 0, 0, 2 * Math.PI);
  c.fillStyle = gradient(c, 0, -92, 0, 66, "#236647", "#0d4638");
  c.fill();
  const tiers = [
    [0, 63, 106, "#24735c", "#0e463a"],
    [-52, 8, 89, "#328469", "#145340"],
    [-115, -50, 72, "#3e9775", "#20634f"],
  ];
  for (const [top, bottom, width, light, dark] of tiers) {
    c.save();
    c.translate(0, top);
    c.scale(width / 100, (bottom - top) / 100);
    shape(
      c,
      "M0 -9 C-31 18 -56 53 -96 81 Q-106 88 -92 92 Q-80 95 -65 91 Q-73 105 -44 97 Q0 111 44 97 Q73 105 65 91 Q80 95 92 92 Q106 88 96 81 C56 53 31 18 0 -9",
      gradient(c, 0, 0, 3, 105, light, dark),
    );
    c.restore();
  }
  shape(
    c,
    "M0 -143L6 -130L21 -128L10 -118L13 -103L0 -110L-13 -103L-10 -118L-21 -128L-6 -130Z",
    gradient(c, -12, -137, 11, -105, "#ffdf89", "#fff1b6", "#e29b33"),
  );
  for (const [x, y] of [
    [-39, -68],
    [40, -62],
    [-62, -12],
    [64, -18],
    [-66, 35],
    [54, 42],
  ]) {
    dot(
      c,
      x,
      y,
      6.3,
      gradient(c, x - 3, y - 6, x + 3, y + 6, "#ff6356", "#ca2032", "#93152a"),
    );
  }
  c.shadowColor = "#ffbd53";
  c.shadowBlur = 23;
  for (const [x, y] of [
    [-16, -92],
    [18, -78],
    [-51, -42],
    [54, -37],
    [-59, 12],
    [58, 9],
    [-83, 49],
    [82, 44],
    [-29, 52],
    [16, 56],
  ]) {
    dot(c, x, y, 3.1, "#fff2bb");
  }
}
function snowman(c) {
  const white = c.createRadialGradient(-22, -40, 38, 0, -13, 84);
  white.addColorStop(0, "#fffdf9");
  white.addColorStop(0.76, "#f4f6fa");
  white.addColorStop(1, "#c7d5e4");
  shape(c, "M0 -94 C98 -94 107 60 0 60 C-107 60 -98 -94 0 -94", white);
  shape(
    c,
    "M23 54Q34 93 57 96L67 74Q48 68 46 43Z",
    gradient(c, 32, 54, 61, 90, "#8d1427", "#cc2232", "#ec3641"),
  );
  shape(
    c,
    "M-55 38Q0 57 55 38Q65 48 58 62Q12 82 -58 62Q-65 50 -55 38",
    gradient(c, -55, 39, 52, 64, "#b5162b", "#ed3941", "#b21328"),
  );
  c.translate(21, -77);
  c.rotate(0.24);
  const felt = gradient(c, -39, 0, 35, 0, "#171824", "#393846", "#121421");
  shape(c, "M-32 1L-37 -46Q-37 -54 -30 -54H30Q37 -54 37 -46L32 1Z", felt);
  shape(c, "M-34 -18Q0 -13 34 -18L32 -5Q0 1 -32 -5Z", "#c82634");
  shape(c, "M-49 -6Q0 -2 49 -6Q56 -5 53 3Q0 14 -53 3Q-56 -5 -49 -6", felt);
  shape(
    c,
    "M-23 -10Q-50 -10 -49 -24Q-32 -26 -23 -10M-23 -10Q-33 -30 -19 -35Q-11 -20 -23 -10",
    "#27815c",
  );
  dot(c, -27, -12, 5, "#fc4243");
  dot(c, -19, -15, 4, "#bf1626");
}

// Render once at 5x. Only the mask is cleared inside the opening, never the camera.
const layers = new Map();
export function mask(c, id, preview) {
  if (!layers.has(id)) {
    const layer = document.createElement("canvas");
    layer.width = 1200;
    layer.height = 1300;
    const ctx = layer.getContext("2d");
    ctx.setTransform(5, 0, 0, 5, 600, 750);
    ctx.save();
    if (id === 2) tree(ctx);
    else snowman(ctx);
    ctx.restore();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.ellipse(0, -10, 50, 59, 0, 0, Math.PI * 2);
    ctx.fill();
    // Fix the fine grain to the mask so it never flickers during tracking.
    const pixels = ctx.getImageData(0, 0, layer.width, layer.height);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      const grain = (Math.random() - 0.5) * 18;
      for (let k = i; k < i + 3; k++) data[k] += grain;
    }
    ctx.putImageData(pixels, 0, 0);
    layers.set(id, layer);
  }
  if (preview) {
    c.scale(0.87, 0.87);
    c.translate(0, id === 2 ? 38 : 20);
  }
  c.drawImage(layers.get(id), -120, -150, 240, 260);
}
