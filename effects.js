const props = new Image();
// Cache the soft, low-detail look once, independent of capture resolution.
const overlays = [];
props.onload = () => {
  const resolution = 160;
  const layer = document.createElement("canvas");
  layer.width = layer.height = resolution;
  const ctx = layer.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  for (let i = 0; i < 6; i++) {
    ctx.clearRect(0, 0, resolution, resolution);
    ctx.drawImage(
      props,
      (i % 3) * 512,
      Math.floor(i / 3) * 512,
      512,
      512,
      0,
      0,
      resolution,
      resolution,
    );
    const overlay = document.createElement("canvas");
    overlay.width = overlay.height = resolution;
    const out = overlay.getContext("2d");
    out.filter = "blur(0.6px) contrast(78%) saturate(108%) brightness(105%)";
    out.drawImage(layer, 0, 0);
    // Keep silhouettes defined as the texture softens.
    out.globalCompositeOperation = "destination-in";
    out.filter = "none";
    out.drawImage(layer, 0, 0);
    overlays.push(overlay);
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
function nose(c) {
  c.save();
  c.scale(1, 0.91);
  const red = c.createRadialGradient(-6, -7, 0, -2, -2, 16);
  red.addColorStop(0, "#ff817a");
  red.addColorStop(0.2, "#ef5149");
  red.addColorStop(0.65, "#d22e34");
  red.addColorStop(1, "#a91b25");
  c.fillStyle = red;
  c.beginPath();
  c.arc(0, 0, 12.5, 0, 2 * Math.PI);
  c.fill();
  c.restore();
}
function lights(c, w, t, preview) {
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
  for (let i = 1; i <= 100; i++) {
    const x = ((i * 0.618034) % 1) * w + 10 * Math.sin(t * 0.8 + i);
    const y = ((i * 97.2 + t * (19 + (i % 6) * 8)) % 450) - 25;
    const r = i % 8 === 0 ? 11 : 2 + (i % 4);
    glow(c, x, y, r, r > 6 ? "#ffffff9a" : "#ffffffee");
  }
}
function cake(c, w, t, lit, preview) {
  const size = Math.min(w * 0.75, preview ? 266 : 185);
  c.translate(w / 2, preview ? 188 : 347);
  c.scale(size / 512, size / 512);
  prop(c, 4, 0, 0, 512);
  if (!lit) return;
  for (const x of [-75, 3, 80]) {
    c.save();
    c.translate(x, -188);
    c.rotate(0.12 * Math.sin(t * 9 + x));
    c.globalCompositeOperation = "screen";
    glow(c, 0, -18, 56, "#ff9c24cb");
    c.fillStyle = "#ffac39";
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-22, 0, -5, -36, 2, -48);
    c.bezierCurveTo(2, -27, 23, -1, 0, 0);
    c.fill();
    glow(c, 0, -12, 13, "#ffffff");
    c.restore();
  }
}
export function decorate(c, id, w, t, face, lit) {
  const preview = !face;
  if ([0, 1, 6, 7].includes(id)) {
    if (preview) {
      c.translate(w / 2, 185);
      const zoom = Math.min(w / 260, 1.45);
      c.scale(zoom, zoom);
    } else {
      c.translate(face.x, face.y);
      c.rotate(face.angle);
      c.scale(face.size / 100, face.size / 100);
      c.shadowColor = "rgba(26,10,6,.14)";
      c.shadowOffsetY = ((face.size * c.canvas.height) / 400) * 0.032;
      c.shadowBlur = c.shadowOffsetY * 2;
    }
  }
  switch (id) {
    case 0:
      c.rotate(-0.065);
      if (preview) prop(c, 0, 0, 0, 202);
      else prop(c, 0, 4, -54, 197, 302, 380);
      break;
    case 1:
      if (preview) c.scale(3.3, 3.3);
      nose(c);
      break;
    case 2:
      if (preview) prop(c, 1, w / 2, 177, Math.min(w, 300));
      else prop(c, 1, w * 0.85, 291, Math.min(w * 0.43, 298));
      break;
    case 3:
      lights(c, w, t, preview);
      break;
    case 4:
      snow(c, w, t);
      break;
    case 5:
      cake(c, w, t, lit, preview);
      break;
    case 6:
      if (preview) prop(c, 2, 0, 0, 190);
      else prop(c, 2, 0, 20, 120, 247, 146);
      break;
    case 7:
      if (preview) prop(c, 3, 0, 0, 202);
      else prop(c, 3, 0, -93, 214, 256, 255, 332);
      break;
    case 8:
      if (preview) prop(c, 5, w / 2, 180, Math.min(w, 285));
      else prop(c, 5, w * 0.83, 310, Math.min(w * 0.42, 240));
  }
}
