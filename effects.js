const props = new Image();
props.src = "./props.webp";

// Each photo occupies a 512px square. Anchor coordinates are in that square.
function prop(c, index, x, y, size, anchorX = 256, anchorY = 256, crop = 512) {
  if (!props.naturalWidth) return;
  const unit = size / 512;
  c.drawImage(
    props,
    (index % 3) * 512,
    Math.floor(index / 3) * 512,
    512,
    crop,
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
  red.addColorStop(0, "#ff9183");
  red.addColorStop(0.2, "#ed4135");
  red.addColorStop(0.65, "#bd1016");
  red.addColorStop(1, "#5c0811");
  c.fillStyle = red;
  c.beginPath();
  c.arc(0, 0, 14, 0, 2 * Math.PI);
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
  for (let i = 0; i < 24; i++) {
    const u = (i + 0.5) / 24,
      x = u * w,
      h = y(u) + 5;
    c.globalAlpha = 0.86 + 0.14 * Math.cos(i * 4 + t * 2);
    glow(c, x, h, 42, "#ffa333af");
    glow(c, x, h, 13, "#ffbd59");
    c.fillStyle = "#fff7cd";
    c.beginPath();
    c.ellipse(x, h, 3.6, 5, Math.sin(i), 0, Math.PI * 2);
    c.fill();
  }
}
function snow(c, w, t) {
  for (let i = 1; i <= 136; i++) {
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
    glow(c, 0, -18, 78, "#ff9c24cb");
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
      c.shadowColor = "rgba(26,10,6,.34)";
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
      else prop(c, 1, w * 0.84, 291, Math.min(w * 0.48, 345));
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
      else prop(c, 2, 0, 20, 131, 247, 146);
      break;
    case 7:
      if (preview) prop(c, 3, 0, 0, 202);
      else prop(c, 3, 0, -93, 226, 256, 255, 332);
      break;
    case 8:
      if (preview) prop(c, 5, w / 2, 180, Math.min(w, 285));
      else prop(c, 5, w * 0.82, 310, Math.min(w * 0.47, 267));
  }
}
