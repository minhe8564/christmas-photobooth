// Face coordinates use the tip of the nose as origin and a face width of 100.
function fill(c, d, paint, opening) {
  const shape = new Path2D(d);
  if (opening) {
    shape.moveTo(opening[0] + opening[2], opening[1]);
    shape.ellipse(...opening, 0, 0, 2 * Math.PI);
  }
  c.fillStyle = paint;
  c.fill(shape, "evenodd");
}
function oval(c, x, y, rx, ry, color) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  c.fillStyle = color;
  c.fill();
}
function tone(c, top, bottom, a, b) {
  const g = c.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}
const cream = "#fffaf1";
function red(c, top, bottom) {
  return tone(c, top, bottom, "#ec3741", "#b41328");
}
function white(c, top, bottom) {
  return tone(c, top, bottom, cream, "#e1dcda");
}

function hat(c) {
  c.rotate(-0.09);
  fill(
    c,
    "M-67 -67Q-67 -99 -44 -112L-78 -89Q-65 -144 0 -140Q54 -139 65 -66Z",
    red(c, -140, -66),
  );
  fill(
    c,
    "M-83 -89Q-71 -143 2 -140Q-38 -134 -58 -98L-75 -83Z",
    red(c, -130, -81),
  );
  oval(c, -82, -86, 16, 16, white(c, -96, -69));
  fill(
    c,
    "M-69 -69Q-68 -80 -57 -81Q0 -93 58 -80Q70 -78 70 -67L70 -53Q69 -45 60 -46Q0 -57 -59 -46Q-70 -44 -70 -55Z",
    white(c, -75, -45),
  );
}
function tree(c) {
  fill(
    c,
    "M0 -151Q22 -112 73 -70Q79 -62 50 -64Q62 -42 96 -16Q102 -9 70 -9Q83 17 116 46Q127 57 104 59Q0 77 -104 59Q-127 57 -116 46Q-83 17 -70 -9Q-102 -9 -96 -16Q-62 -42 -50 -64Q-79 -62 -73 -70Q-22 -112 0 -151Z",
    tone(c, -135, 63, "#408964", "#104837"),
    [0, -10, 49, 59],
  );
  fill(
    c,
    "M0 -169L7 -154L24 -152L12 -140L15 -124L0 -132L-15 -124L-12 -140L-24 -152L-7 -154Z",
    "#ffcf71",
  );
  for (const [x, y] of [
    [-27, -91],
    [46, -68],
    [-61, -32],
    [65, -6],
    [-73, 18],
    [79, 39],
    [0, 58],
  ]) {
    oval(c, x, y, 5, 5, "#ffdfa3");
  }
  for (const [x, y] of [
    [-46, -68],
    [12, -92],
    [61, -34],
    [-62, -3],
    [55, 29],
    [-42, 48],
  ]) {
    oval(c, x, y, 8, 8, red(c, y - 7, y + 8));
  }
}
function beard(c) {
  fill(
    c,
    "M-51 -14Q-65 26 -57 44L-55 34Q-50 63 -29 78L-32 70Q-22 86 0 95Q22 86 32 70L29 78Q50 63 55 34L57 44Q65 26 51 -14Q34 34 0 31Q-34 34 -51 -14",
    white(c, 28, 94),
  );
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    fill(c, "M-1 9C14 -1 26 18 46 8Q33 33 0 16Z", white(c, 8, 24));
    c.restore();
  }
}
function antlers(c) {
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    fill(
      c,
      "M36 -73Q64 -103 55 -151C54 -160 64 -161 66 -151L69 -126Q83 -129 87 -148C89 -156 99 -153 98 -145Q95 -119 68 -113L64 -97Q85 -98 100 -119C106 -127 114 -119 110 -112Q94 -86 59 -85L49 -68Z",
      tone(c, -150, -73, "#bc8554", "#704021"),
    );
    fill(c, "M42 -66Q59 -92 96 -81Q77 -50 42 -59Z", "#a66a40");
    fill(c, "M49 -64Q65 -78 85 -76Q68 -60 49 -64", "#efb696");
    oval(c, 46, -72, 8, 8, "#b0162b");
    oval(c, 57, -78, 6, 6, "#e83a39");
    c.restore();
  }
}
function snowman(c) {
  oval(c, 0, 117, 86, 68, white(c, 85, 175));
  for (const y of [91, 121, 151]) oval(c, 0, y, 5, 5, "#333033");
  fill(
    c,
    "M0 -97C109 -97 108 67 0 67C-108 67 -109 -97 0 -97Z",
    white(c, -60, 62),
    [0, -10, 49, 58],
  );
  fill(c, "M25 50Q28 90 44 118L66 110Q46 74 51 49Z", "#a71929");
  fill(
    c,
    "M-61 34Q0 57 61 34Q70 45 62 62Q0 82 -62 62Q-70 45 -61 34",
    red(c, 38, 68),
  );
  c.translate(9, -84);
  c.rotate(0.19);
  fill(c, "M-59 0C-57 -70 57 -70 59 0Z", red(c, -51, 0));
  oval(c, 0, -55, 15, 15, cream);
  fill(c, "M-63 -5Q0 -19 63 -5L64 13Q0 2 -64 13Z", "#c12134");
}
export function shortcake(c) {
  fill(c, "M-236 0H236V114C236 172 -236 172 -236 114Z", white(c, 6, 162));
  fill(
    c,
    "M-236 60C-236 116 236 116 236 60V77C236 133 -236 133 -236 77Z",
    "#d58979",
  );
  oval(c, 0, 0, 236, 46, cream);
  for (const x of [-194, -137, 137, 194]) {
    c.save();
    c.translate(x, Math.abs(x) > 150 ? 4 : -15);
    fill(
      c,
      "M-23 0Q-20 -33 0 -50Q20 -33 23 0Q23 18 0 18Q-23 18 -23 0",
      red(c, -50, 16),
    );
    for (const [u, v] of [
      [0, -32],
      [-9, -13],
      [9, -13],
      [0, 0],
    ])
      oval(c, u, v, 1.8, 3, "#ffcb87");
    c.restore();
  }
  for (const x of [-61, 1, 62]) {
    c.fillStyle = "#4c2c23";
    c.fillRect(x - 2, -160, 4, 16);
    c.fillStyle = "#cc3540";
    c.fillRect(x - 9, -147, 18, 151);
    for (let y = -119; y < 5; y += 35)
      fill(c, `M${x - 9} ${y}l18 -16v14l-18 16Z`, cream);
  }
}

// Draw once at a fixed scale so the texture stays still as the face moves.
const costumes = new Map();
export function costume(c, id, preview) {
  const [draw, offset] = {
    0: [hat, 93],
    2: [tree, 48],
    6: [beard, -42],
    7: [antlers, 108],
    8: [snowman, -12],
  }[id];
  if (!costumes.has(id)) {
    const layer = document.createElement("canvas");
    layer.width = 520;
    layer.height = 740;
    const ctx = layer.getContext("2d");
    ctx.translate(260, 360);
    ctx.scale(2, 2);
    draw(ctx);
    ctx.resetTransform();
    ctx.globalCompositeOperation = "copy";
    ctx.filter = "blur(1.8px)";
    ctx.drawImage(layer, 0, 0);
    const pixels = ctx.getImageData(0, 0, 520, 740);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      const grain = (Math.random() - 0.5) * 15;
      for (let k = i; k < i + 3; k++) data[k] += grain;
    }
    ctx.putImageData(pixels, 0, 0);
    costumes.set(id, layer);
  }
  if (preview) {
    const zoom = id === 8 ? 0.68 : id === 2 ? 0.86 : 1;
    c.scale(zoom, zoom);
    c.translate(0, offset);
  }
  if (!preview) c.globalAlpha *= 0.96;
  c.drawImage(costumes.get(id), -130, -180, 260, 370);
}
