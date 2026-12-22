const clampp = (x) => Math.max(0, Math.min(1, x));
// A ground of cooling embers seen at a low angle: it breathes, and swells and glows under the pointer.
function Embers(canvas) {
  const c = canvas.getContext("2d"),
    COL = ["#3a2018", "#6e2812", "#b53a10", "#ff5a1f", "#ffb066"];
  let W = 0,
    H = 0;
  return {
    resize() {
      const d = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * d;
      canvas.height = H * d;
      c.setTransform(d, 0, 0, d, 0, 0);
    },
    frame(ms, client) {
      if (!W) return;
      const t = ms / 1000,
        b = canvas.getBoundingClientRect(),
        m = client ? [client[0] - b.left, client[1] - b.top] : null,
        paths = COL.map(() => new Path2D()),
        hz = H * (W < 700 ? 0.7 : 0.63),
        n = W < 700 ? 84 : 210,
        R = 62;
      for (let j = 0; j < R; j++) {
        const z = 1 / (0.36 + ((R - j - ((t * 0.55) % 1)) / R) * 0.9),
          y0 = hz + ((z - 0.8) * (H - hz)) / 1.9,
          sp = (W / n) * z * 1.27;
        const w = R - j + Math.floor(t * 0.55);
        for (let i = -n / 2; i <= n / 2; i++) {
          const x = W * 0.5 + i * sp;
          if (x < -8 || x > W + 8) continue;
          const a =
            Math.sin(i * 0.13 + w * 0.11) * Math.sin(w * 0.17 - i * 0.05) +
            0.55 * Math.sin(i * 0.29 - w * 0.23 + 1.3);
          let h = a * 0.5 + 0.5,
            y = y0 - a * 12 * z;
          let near = 0;
          if (m) {
            const dx = x - m[0],
              dy = (y - m[1]) * 1.7;
            near = Math.exp(-(dx * dx + dy * dy) / 16000);
            y -= near * 15 * z;
          }
          const heat = clampp(
              Math.pow(clampp(h), 2.2) *
                (0.75 + 0.25 * Math.sin(t * 1.3 + i * 0.7 + w)) +
                near * 0.75,
            ),
            q = Math.min(4, Math.floor(heat * 5)),
            r = Math.min(4.6, (0.55 + heat * 0.75) * z * 1.05);
          if (y > H + 6) continue;
          paths[q].moveTo(x + r, y);
          paths[q].arc(x, y, r, 0, 7);
        }
      }
      c.clearRect(0, 0, W, H);
      paths.forEach((g, i) => {
        c.fillStyle = COL[i];
        c.fill(g);
      });
    },
  };
}
