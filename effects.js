const cream = "#fffaf0",
  berry = "#da3842",
  honey = "#ffdb91";
export function decorate(c, id, w, t, face, lit) {
  c.lineCap = "round";
  c.lineJoin = "round";
  function draw(d, fill, stroke, width = 3) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function line(d, width = 3, col = cream) {
    draw(d, null, col, width);
  }
  function dot(x, y, r, col = cream, h = r) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function at(x, y, s, fn, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(s, s);
    fn();
    c.restore();
  }
  function sparkle(x, y, s = 1, color = cream) {
    at(x, y, s, () =>
      draw("M0 -15Q1 -1 11 0Q1 1 0 15Q-1 1 -11 0Q-1 -1 0 -15", color),
    );
  }
  function pair(fn) {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      fn();
      c.restore();
    }
  }
  function cheeks() {
    pair(() => {
      dot(36, 5, 12, "#fa737256", 6);
      line("M30 6l2 -4M36 7l2 -4M42 6l2 -4", 1.6);
    });
  }
  if ([0, 1, 6, 7].includes(id)) {
    c.translate(face.x, face.y);
    c.rotate(face.angle);
    c.scale(face.size / 100, face.size / 100);
  }
  switch (id) {
    case 0:
      at(
        0,
        -66,
        1,
        () => {
          draw(
            "M-60 -7Q-45 -86 13 -86Q57 -86 82 -29Q57 -43 42 -44L60 -7Z",
            berry,
            cream,
          );
          line("M42 -44L31 -53", 2);
          draw(
            "M-64 -11Q-62 -23 0 -22Q64 -22 64 -10L64 2Q64 7 56 6Q0 -3 -56 6Q-65 8 -64 -1Z",
            cream,
          );
          dot(81, -28, 14);
          sparkle(-20, -52, 0.7);
          sparkle(-7, -42, 0.35);
        },
        -0.12,
      );
      sparkle(-92, -96, 0.9);
      sparkle(-81, -112, 0.42);
      break;
    case 1:
      cheeks();
      dot(0, 0, 14, berry, 12);
      line("M-8 -4Q-6 -7 -3 -7", 2.6);
      pair(() => {
        sparkle(72, -15, 0.7);
        sparkle(84, -29, 0.38);
      });
      break;
    case 2:
      for (const [x, y, s] of [
        [0.845, 163, 1],
        [0.13, 227, 0.65],
      ]) {
        at(w * x, y, s * Math.min(w / 500, 1), () => {
          draw(
            "M0 -44L7 -29L23 -27L11 -15L14 1L0 -7L-14 1L-11 -15L-23 -27L-7 -29Z",
            honey,
          );
          line(
            "M0 6Q-15 39 -43 63L-14 58Q-34 91 -65 112L-24 104Q-54 144 -88 160Q-2 148 84 159Q48 136 24 104L62 112Q32 86 14 58L43 63Q17 37 0 6ZM0 156v30",
            4,
          );
          for (const [a, b] of [
            [-8, 44],
            [23, 92],
            [-26, 132],
            [9, 120],
            [-16, 83],
          ])
            dot(a, b, 4.5, honey);
          sparkle(64, 34);
          sparkle(-59, 12, 0.65);
        });
      }
      break;
    case 3: {
      const y = (u) => 16 + 55 * Math.sin(Math.PI * u * 2) ** 2;
      c.beginPath();
      for (let i = 0; i <= 100; i++) c.lineTo((w * i) / 100, y(i / 100));
      c.lineWidth = 2;
      c.strokeStyle = "#ffefcecf";
      c.stroke();
      for (let i = 0; i < 18; i++) {
        const u = (i + 0.5) / 18,
          drop = 11 + ((i * 13) % 29);
        at(w * u, y(u), 1, () => {
          line("M0 0v" + drop, 1.6);
          c.shadowBlur = 19 * c.getTransform().a;
          c.shadowColor = "#ffb238";
          c.globalAlpha = 0.83 + 0.17 * Math.sin(t * 2 + i);
          if (i % 3 === 1) sparkle(0, drop + 10, 1.3, honey);
          else dot(0, drop + 6, 6, "#fff2cc", 8);
        });
      }
      break;
    }
    case 4:
      c.fillStyle = "#a7d7ff16";
      c.fillRect(0, 0, w, 400);
      for (let i = 1; i < 105; i++) {
        const x = ((i * 0.618034) % 1) * w + 9 * Math.sin(t + i),
          y = ((i * 97.2 + t * (14 + (i % 6) * 6)) % 440) - 20;
        c.globalAlpha = 0.48 + (i % 5) * 0.12;
        if (i % 13) dot(x, y, 1 + (i % 4));
        else
          at(
            x,
            y,
            0.85,
            () => {
              for (let j = 0; j < 6; j++) {
                c.rotate(Math.PI / 3);
                line("M0 0V16M-5 7L0 11L5 7", 2);
              }
            },
            t * 0.2,
          );
      }
      break;
    case 5:
      at(w / 2, 333, 0.74, () => {
        draw(
          "M-105 0V-32C-105 -61 105 -61 105 -32V0C105 33 -105 33 -105 0",
          "#ffefe4",
          cream,
          4,
        );
        line("M-102 -31C-102 -6 102 -6 102 -31", 3, "#e3bd9d");
        for (let i = -1; i <= 1; i++) {
          at(53 * i, -39, 1, () => {
            line("M0 0V-37", 10, cream);
            line("M-4 -4l8 -6M-4 -16l8 -6M-4 -28l8 -6", 3, berry);
            line("M0 -42v-6", 2);
            if (lit) {
              c.shadowColor = "#ffb540";
              c.shadowBlur = 20 * c.getTransform().a;
              at(
                0,
                -49,
                1,
                () => draw("M0 0C-17 0 -8 -16 0 -25Q18 0 0 0", honey),
                0.13 * Math.sin(t * 6 + i),
              );
            }
          });
        }
        sparkle(-130, -52);
        sparkle(128, -26, 0.85);
        sparkle(139, -46, 0.4);
      });
      break;
    case 6:
      draw(
        "M-48 -3Q-35 36 0 32Q35 36 48 -3Q63 26 46 43Q46 61 28 64Q22 81 0 86Q-22 81 -28 64Q-46 61 -46 43Q-63 26 -48 -3",
        cream,
      );
      pair(() => draw("M0 10C14 -1 20 21 40 10Q29 32 0 16", cream));
      sparkle(66, 36, 0.66);
      sparkle(-65, 13, 0.8);
      break;
    case 7:
      pair(() => {
        const horns =
          "M42 -68Q75 -99 59 -142M64 -109Q89 -113 90 -137M59 -94Q83 -88 99 -104";
        line(horns, 11);
        line(horns, 6, "#b8794c");
        draw("M46 -68Q64 -86 86 -75Q69 -54 46 -68", "#cb9060", cream, 3);
        dot(50, -72, 7, berry);
        dot(60, -79, 5, berry);
      });
      cheeks();
      break;
    case 8:
      at(
        w * 0.81,
        266,
        Math.min(1, w / 550),
        () => {
          dot(0, 119, 84);
          dot(0, 0, 59);
          line("M-47 44Q0 62 47 44M25 53l13 51", 17, berry);
          for (const x of [-20, 20]) {
            dot(x, 0, 4.6, "#352d2a");
            dot(x * 1.7, 12, 8, "#f6c4b7", 5);
          }
          draw("M4 7L-24 14L4 17Z", "#e89049");
          line("M-9 24Q0 30 9 24", 2.5, "#352d2a");
          for (let i = 0; i < 2; i++) dot(0, 81 + i * 26, 5, "#352d2a");
          at(
            0,
            -39,
            1,
            () => {
              draw("M-49 0Q-44 -60 8 -54Q37 -52 47 0", berry);
              dot(4, -57, 11);
              line("M-48 0H48", 15, cream);
            },
            0.13,
          );
          sparkle(-91, -56);
          sparkle(-77, -78, 0.55);
        },
        0.15,
      );
  }
}
