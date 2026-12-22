export function decorate(c, id, w, t, face, lit) {
  const white = "#fffaf0",
    red = "#ef1732",
    gold = "#ffcc39",
    green = "#099667",
    brown = "#813e20";
  function oval(x, y, r, col, h = r) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, 7);
    c.fill();
  }
  function ball(x, y, r, col) {
    const g = c.createRadialGradient(x - r * 0.36, y - r * 0.45, 0, x, y, r);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.22, col);
    g.addColorStop(0.7, col);
    g.addColorStop(1, "#370819");
    oval(x, y, r, g);
  }
  function path(d, col, stroke = 0) {
    let p = new Path2D(d);
    if (stroke) {
      c.strokeStyle = col;
      c.lineWidth = stroke;
      c.stroke(p);
    } else {
      c.fillStyle = col;
      c.fill(p);
    }
  }
  function glow(color, size = 18) {
    c.shadowColor = color;
    c.shadowBlur = size * c.getTransform().a;
  }
  function star(x, y, r, color = gold) {
    c.save();
    c.translate(x, y);
    c.scale(r / 10, r / 10);
    path("M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z", color);
    c.restore();
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  if ([0, 1, 6, 7].includes(id)) {
    c.translate(face.x, face.y);
    c.rotate(face.angle);
    c.scale(face.size / 100, face.size / 100);
    glow("#21091280", 6);
  }
  switch (id) {
    case 0: {
      const g = c.createLinearGradient(-70, -130, 75, -105);
      g.addColorStop(0, "#ac0015");
      g.addColorStop(0.42, "#ff2632");
      g.addColorStop(1, "#ad0019");
      path("M-66 -68Q-53 -178 42 -155Q68 -153 87 -99L48 -115L63 -60Z", g);
      path("M50 -90L42 -131L65 -107Z", "#950315");
      path(
        "M-70 -71 Q-72 -85 -56 -87 Q0 -99 59 -83 Q73 -81 69 -61 Q67 -52 55 -54 Q2 -68 -56 -59 Q-72 -56 -70 -71",
        white,
      );
      oval(86, -94, 19, white);
      break;
    }
    case 1:
      glow("#ff1526", 24);
      ball(0, 1, 19, "#ff091a");
      glow("transparent");
      oval(-6, -6, 5, "#ffeded", 3);
      for (const x of [-37, 37]) oval(x, 7, 12, "#ff416553", 7);
      break;
    case 2:
      for (const side of [-1, 1]) {
        c.save();
        c.translate(w / 2 + side * w * 0.38, 380);
        c.scale(side * Math.min(1, w / 580), side === 1 ? 1 : 0.72);
        c.fillStyle = brown;
        c.fillRect(-14, -60, 28, 96);
        glow("#081e1aaa", 6);
        for (let i = 0; i < 4; i++) {
          c.save();
          c.translate(0, -125 - i * 49);
          let s = 1 - i * 0.15;
          c.scale(s, s);
          path(
            "M0 -61 Q45 25 97 59 Q70 85 0 81 Q-70 85 -97 59 Q-45 25 0 -61",
            ["#00593e", "#007954", green, "#10ae77"][i],
          );
          path("M-69 39 Q0 91 69 39", gold, 4);
          for (let j = -1; j <= 1; j++)
            ball(
              j * 47,
              48 - j * j * 18,
              12,
              [red, gold, "#58dcff", red][(i + j + 1) & 3],
            );
          c.restore();
        }
        glow(gold);
        star(0, -312, 27);
        c.restore();
      }
      break;
    case 3:
      for (let k = 0; k < 2; k++) {
        let y = k ? 280 : -40;
        path(
          "M0 " + y + " Q" + w / 2 + " " + (y + 210) + " " + w + " " + y,
          "#13362b",
          5,
        );
        for (let i = 0; i < 13; i++) {
          let u = (i + 0.5) / 13,
            x = u * w,
            b = y + 420 * u * (1 - u),
            col = [red, gold, "#20ef92", "#469cff", "#ff6999"][(i + k) % 5];
          c.save();
          c.translate(x, b);
          c.rotate((u - 0.5) * 0.8);
          c.fillStyle = "#183624";
          c.fillRect(-7, -2, 14, 16);
          glow(col, 24 + 10 * Math.sin(i + t * 3));
          oval(0, 26, 11, col, 17);
          oval(-3, 22, 3, "#fffb", 7);
          c.restore();
        }
      }
      break;
    case 4:
      c.fillStyle = "#aedcff29";
      c.fillRect(0, 0, w, 400);
      glow("#fff", 6);
      for (let i = 1; i < 105; i++) {
        let x = (i * 173.72 + 12 * Math.sin(t + i)) % w,
          y = ((i * 97.2 + t * (22 + (i % 6) * 7)) % 440) - 20;
        if (i % 9) oval(x, y, 1 + (i % 6), "#ffffffe0");
        else {
          c.save();
          c.translate(x, y);
          c.rotate(t * 0.25);
          for (let j = 0; j < 6; j++) {
            c.rotate(Math.PI / 3);
            path("M0 0V16M-5 7L0 11L5 7", white, 2);
          }
          c.restore();
        }
      }
      break;
    case 5:
      c.translate(w / 2, 354);
      glow("#31140788", 6);
      oval(0, 36, 135, red, 34);
      c.fillStyle = "#ffd5ab";
      c.fillRect(-120, -6, 240, 49);
      path(
        "M-120 -6H120V18Q100 42 82 18Q63 40 41 18Q19 39 0 18Q-20 42 -40 18Q-60 39 -80 18Q-100 43 -120 18Z",
        white,
      );
      oval(0, -6, 120, white, 25);
      for (let i of [-1, 1]) {
        oval(i * 89, -18, 16, red, 21);
        star(i * 89, -36, 9, green);
      }
      for (let i = -1; i <= 1; i++) {
        c.save();
        c.translate(i * 48, -8);
        c.fillStyle = i ? red : green;
        c.fillRect(-7, -50, 14, 52);
        for (let j = 0; j < 4; j++) path("M-6 " + -j * 12 + "l12 -7", white, 4);
        if (lit) {
          glow("#ff9900", 28);
          oval(Math.sin(t * 8 + i) * 2, -68, 10, "#ff9700", 17);
          oval(0, -64, 6, "#fffbc3", 12);
        }
        c.restore();
      }
      break;
    case 6:
      path("M-49 -9Q-32 40 0 38Q32 40 49 -9Q73 75 0 96Q-73 75 -49 -9", white);
      for (let i = -3; i <= 3; i++) oval(i * 14, 81 - i * i * 5, 16, white);
      for (let s of [-1, 1]) {
        c.scale(-1, 1);
        path("M0 8C25 -4 27 24 48 8Q34 34 0 15", white);
      }
      break;
    case 7:
      for (let s of [-1, 1]) {
        c.scale(-1, 1);
        for (const [color, size] of [
          [brown, 16],
          ["#cd8043", 10],
        ])
          path(
            "M42 -71Q82 -116 68 -151M72 -122Q95 -120 101 -141M62 -100Q90 -92 109 -110",
            color,
            size,
          );
        oval(69, -63, 28, brown, 15);
        oval(72, -62, 17, "#ffad88", 8);
        ball(50, -76, 12, red);
        ball(63, -83, 8, gold);
      }
      break;
    case 8:
      c.translate(w * 0.78, 235);
      c.scale(Math.min(1, w / 510), Math.min(1, w / 510));
      c.rotate(0.14);
      glow("#13243b55", 7);
      oval(0, 142, 98, "#e0f2ff", 109);
      oval(0, 0, 75, white, 70);
      path("M-63 49Q0 75 63 49", red, 26);
      path("M29 68L48 132", red, 25);
      for (let x of [-27, 27]) {
        oval(x, -7, 8, "#222");
        oval(x - 2, -10, 2, white);
        oval(x * 1.6, 13, 11, "#ffb1a2", 6);
      }
      path("M-18 26Q0 40 18 26", "#402427", 4);
      path("M6 2L-43 14L5 17Z", "#ff7819");
      oval(0, -51, 88, "#202835", 15);
      c.fillStyle = "#202835";
      c.fillRect(-52, -129, 104, 77);
      c.fillStyle = red;
      c.fillRect(-52, -79, 104, 18);
      star(34, -72, 13);
      for (let i = 0; i < 3; i++) oval(0, 90 + i * 28, 7, "#24252e");
  }
}
