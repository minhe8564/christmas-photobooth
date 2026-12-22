import { costume, shortcake } from "./costumes";

function glow(c, x, y, r, color) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = light;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function nose(c, preview) {
  // A shallow, rounded tip with a crisp edge and the camera's own shading.
  const tip = new Path2D(
    "M-11.5 -1 C-11.5 -9 11.5 -9 11.5 -1 C11.5 4 4 8 0 8 C-4 8 -11.5 4 -11.5 -1",
  );
  const tint = c.createLinearGradient(0, -7, 0, 8);
  tint.addColorStop(0, "#ff4944d9");
  tint.addColorStop(1, "#eb1426db");
  c.fillStyle = tint;
  c.fill(tip);
  if (!preview) {
    c.globalCompositeOperation = "color";
    c.fillStyle = "#f20e2159";
    c.fill(tip);
    c.globalCompositeOperation = "source-over";
  }
  c.fillStyle = "#fff5e7b3";
  c.beginPath();
  c.ellipse(-4, -3, 2.5, 1, -0.26, 0, Math.PI * 2);
  c.fill();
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
  function strand(start, end, left, right, sag, count, phase) {
    const span = (end - start) * w;
    c.save();
    c.translate(start * w, preview ? 100 : 0);
    c.beginPath();
    c.moveTo(0, left);
    c.quadraticCurveTo(span / 2, (left + right) / 2 + 2 * sag, span, right);
    c.strokeStyle = "#31251999";
    c.lineWidth = 1.2;
    c.stroke();
    for (let i = 0; i < count; i++) {
      const seed = i * 4 + phase;
      const u = (i + 0.5) / count;
      const x = u * span;
      const y = left + (right - left) * u + 4 * sag * u * (1 - u);
      const drop = 7 + 3 * Math.sin(seed);
      c.fillStyle = "#463222cc";
      c.fillRect(x - 0.7, y, 1.4, drop);
      c.fillRect(x - 1.8, y + drop - 3, 3.6, 3);
      c.save();
      c.translate(x, y + drop + 3);
      c.globalCompositeOperation = "screen";
      c.globalAlpha = 0.88 + 0.12 * Math.cos(seed + t * 1.6);
      glow(c, 0, 0, 25, "#ffac486e");
      glow(c, 0, 0, 10, "#ffce77");
      c.fillStyle = i % 3 === 0 ? "#ffe3a1" : "#fff9dd";
      c.beginPath();
      c.ellipse(0, 0, 2.7, 4.2, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  }
  strand(0, 0.22, 89, -12, 33, 6, 0);
  strand(0.29, 0.74, -9, -6, 42, 10, 2);
  strand(0.81, 1, -10, 70, 38, 5, 4);
}
// Keep independent trajectories across frames and randomize each new fall.
const flakes = Array.from({ length: 88 }, () => ({
  start: Math.random() * 450,
  x: Math.random(),
  speed: 16 + Math.random() * 49,
  depth: Math.random(),
  sway: 5 + Math.random() * 29,
  phase: Math.random() * Math.PI * 2,
  frequency: 0.35 + Math.random() * 0.95,
  drift: Math.random() * 0.6 + 0.2,
}));
function snow(c, w, t) {
  const wind = 26 * Math.sin(0.45 * t) + 12 * Math.sin(0.87 * t);
  for (const f of flakes) {
    const travel = f.start + t * f.speed;
    const fall = Math.floor(travel / 450);
    const y = (travel % 450) - 25;
    const wave = Math.sin(t * f.frequency + f.phase);
    const x =
      ((f.x + fall * f.drift) % 1) * w +
      wave * f.sway +
      wind * (0.25 + f.depth);
    const radius = 3 + f.depth ** 2 * 13;
    const flake = c.createRadialGradient(x, y, 0, x, y, radius);
    flake.addColorStop(0, "#ffffff");
    flake.addColorStop(0.38, "#fffefaea");
    flake.addColorStop(1, "#ffffff00");
    c.globalAlpha = (f.depth > 0.82 ? 0.56 : 0.9) * (0.88 + 0.12 * wave);
    c.fillStyle = flake;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
}
function cake(c, w, t, lit, preview) {
  const width = Math.min(w * 0.86, preview ? 380 : 358);
  const height = Math.min(178, width * 0.66);
  const y = 400 - height * 0.18;
  c.save();
  c.translate(w / 2, y);
  c.scale(width / 512, height / 512);
  shortcake(c);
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
  glow(c, w / 2, flameY, width * (0.53 + flicker), "#ff994a5e");
  for (const x of [-113, 1, 115]) {
    c.save();
    c.translate(w / 2 + (x * width) / 512, flameY);
    const scale = height / 512;
    c.scale(scale, scale);
    c.rotate(0.12 * Math.sin(t * 9 + x));
    glow(c, 0, -17, 98, "#ffac46cf");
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
    case 1:
      if (preview) c.scale(3.3, 3.3);
      nose(c, preview);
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
    default:
      costume(c, id, preview);
  }
}
