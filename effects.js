const props = new Image();
// Coordinates are relative to each 512px cell of the prop sheet.
const overlays = [];
const openings = {
  1: [254, 303, 92, 120],
  2: [256, 222, 53, 30],
  5: [234, 225, 98, 96],
};
props.onload = () => {
  for (let i = 0; i < 6; i++) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.scale(0.5, 0.5);
    ctx.drawImage(
      props,
      (i % 3) * 512,
      Math.floor(i / 3) * 512,
      512,
      512,
      0,
      0,
      512,
      512,
    );
    if (openings[i]) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.ellipse(...openings[i], 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Remove the baked-in candle tips so the flames can be blown out.
    if (i === 4) ctx.clearRect(0, 0, 512, 96);
    overlays.push(canvas);
  }
};
props.src = "./props.webp";

// Each photo occupies a 512px square. Anchor coordinates are in that square.
function prop(c, index, x, y, size, anchorX = 256, anchorY = 256, crop = 512) {
  const overlay = overlays[index];
  if (!overlay) return;
  const unit = size / 512;
  c.drawImage(
    overlay,
    0,
    0,
    overlay.width,
    (overlay.height * crop) / 512,
    x - anchorX * unit,
    y - anchorY * unit,
    size,
    crop * unit,
  );
}
function glow(c, x, y, r, color) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = light;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function nose(c, preview) {
  c.save();
  // Tint the tip while letting the camera supply the highlights and shadows.
  c.scale(1, 0.79);
  const tint = c.createRadialGradient(0, 0, 0, 0, 0, 10);
  tint.addColorStop(0, "#cf2227a8");
  tint.addColorStop(0.55, "#c91f249e");
  tint.addColorStop(1, "#d71a2c00");
  c.fillStyle = tint;
  c.fillRect(-10, -10, 20, 20);
  if (!preview) {
    c.globalCompositeOperation = "color";
    glow(c, 0, 0, 11, "#cc142394");
  }
  c.restore();
}
function lights(c, w, t, face) {
  const preview = !face;
  if (face) {
    const { x, y, size } = face;
    const falloff = c.createRadialGradient(x, y, size * 0.44, x, y, size * 2.6);
    falloff.addColorStop(0, "#180b2500");
    falloff.addColorStop(1, "#180b255c");
    c.fillStyle = falloff;
    c.fillRect(0, 0, w, 400);
    c.save();
    c.globalCompositeOperation = "screen";
    glow(c, x, y - size * 0.24, size * 1.15, "#ffda8746");
    glow(c, x - size * 0.44, y, size * 0.58, "#ff78433d");
    glow(c, x + size * 0.44, y - size * 0.12, size * 0.6, "#ffd16f3b");
    c.restore();
  }
  const y = (u) => (preview ? 107 : 0) + 58 * Math.sin(u * 2 * Math.PI) ** 2;
  c.beginPath();
  for (let i = 0; i <= 160; i++) c.lineTo((w * i) / 160, y(i / 160));
  c.strokeStyle = "#281d16ab";
  c.lineWidth = 1.6;
  c.stroke();
  c.globalCompositeOperation = "screen";
  for (let i = 0; i < 18; i++) {
    const u = (i + 0.5) / 18,
      x = u * w,
      h = y(u) + 5;
    c.globalAlpha = 0.86 + 0.14 * Math.cos(i * 4 + t * 2);
    glow(c, x, h, 32, "#ffa333af");
    glow(c, x, h, 13, "#ffbd59");
    c.fillStyle = "#fff7cd";
    c.beginPath();
    c.ellipse(x, h, 3.6, 5, Math.sin(i), 0, Math.PI * 2);
    c.fill();
  }
}
function snow(c, w, t) {
  for (let i = 1; i <= 88; i++) {
    const depth = ((i * 37) % 89) / 89;
    const x = ((i * 0.618034) % 1) * w + 16 * Math.sin(t * 0.65 + i);
    const y = ((i * 97.2 + t * (20 + depth * 43)) % 450) - 25;
    const radius = 3 + depth ** 2 * 13;
    const flake = c.createRadialGradient(x, y, 0, x, y, radius);
    flake.addColorStop(0, "#ffffff");
    flake.addColorStop(0.42, "#fffefaed");
    flake.addColorStop(1, "#ffffff00");
    c.globalAlpha = depth > 0.82 ? 0.52 : 0.86;
    c.fillStyle = flake;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
}
function cake(c, w, t, lit, preview) {
  const width = Math.min(w * 0.86, preview ? 380 : 358);
  const height = preview ? width * 0.72 : Math.min(216, width * 0.76);
  const y = preview ? 185 : 358;
  c.save();
  c.translate(w / 2, y);
  c.scale(width / 512, height / 512);
  prop(c, 4, 0, 0, 512);
  c.restore();
  const flameY = y - (height * 160) / 512;
  const flicker = Math.sin(t * 8) * 0.018 + Math.sin(t * 13) * 0.015;
  const shade = c.createRadialGradient(
    w / 2,
    flameY,
    0,
    w / 2,
    flameY,
    width * 0.84,
  );
  shade.addColorStop(0, lit ? "#160d0800" : "#100f2377");
  shade.addColorStop(0.27, lit ? "#230e0636" : "#100e2088");
  shade.addColorStop(0.7, lit ? "#100817ba" : "#0e0b19bd");
  shade.addColorStop(1, "#080711df");
  c.fillStyle = shade;
  c.fillRect(0, 0, w, 400);
  if (!lit) return;
  c.globalCompositeOperation = "screen";
  glow(c, w / 2, flameY, width * (0.53 + flicker), "#ff862a71");
  for (const x of [-61, 1, 62]) {
    c.save();
    c.translate(w / 2 + (x * width) / 512, flameY);
    const scale = height / 512;
    c.scale(scale, scale);
    c.rotate(0.12 * Math.sin(t * 9 + x));
    glow(c, 0, -17, 98, "#ff9102db");
    c.fillStyle = "#ffb62b";
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-24, 0, -5, -36, 2, -48);
    c.bezierCurveTo(2, -27, 23, -1, 0, 0);
    c.fill();
    glow(c, 0, -15, 16, "#ffffff");
    c.restore();
  }
}
export function decorate(c, id, w, t, face, lit) {
  const preview = !face;
  if ([0, 1, 2, 6, 7, 8].includes(id)) {
    if (preview) {
      c.translate(w / 2, 185);
      const zoom = Math.min(w / 260, 1.45);
      c.scale(zoom, zoom);
    } else {
      c.translate(face.x, face.y);
      c.rotate(face.angle);
      c.scale(face.size / 100, face.size / 100);
    }
  }
  switch (id) {
    case 0:
      c.rotate(-0.065);
      if (preview) prop(c, 0, 0, 0, 202);
      else prop(c, 0, 3, -49, 184, 296, 373);
      break;
    case 1:
      if (preview) c.scale(3.3, 3.3);
      nose(c, preview);
      break;
    case 2:
      if (preview) prop(c, 1, 0, 0, 216);
      else prop(c, 1, 0, -10, 267, 254, 303);
      break;
    case 3:
      lights(c, w, t, face);
      break;
    case 4:
      snow(c, w, t);
      break;
    case 5:
      cake(c, w, t, lit, preview);
      break;
    case 6:
      if (preview) prop(c, 2, 0, 0, 190);
      else prop(c, 2, 0, 20, 161, 256, 222);
      break;
    case 7:
      if (preview) prop(c, 3, 0, 0, 202);
      else prop(c, 3, 0, -86, 220, 256, 258, 330);
      break;
    case 8:
      if (preview) prop(c, 5, 0, 0, 210);
      else {
        c.scale(1, 1.12);
        prop(c, 5, 0, -9, 264, 234, 225);
      }
  }
}
