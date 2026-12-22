window.BOX = {
  fr_ask: [556, 560],
  fr_files: [556, 537],
  fr_pv0: [556, 471],
  fr_pv1: [556, 471],
  fr_go: [290, 48],
  fr_q0: [556, 385],
  fr_q1: [556, 385],
  fr_band: [936, 317],
  fr_doors: [936, 282],
  fr_check: [1381, 45],
  fr_disc: [801, 45],
  fr_d8: [934, 418],
  fr_d5: [934, 631],
  fr_sheet: [2700, 860],
  fr_sum: [936, 390],
  fr_price: [2700, 860],
  en_ask: [556, 560],
  en_files: [556, 537],
  en_pv0: [556, 471],
  en_pv1: [556, 471],
  en_go: [290, 48],
  en_q0: [556, 361],
  en_q1: [556, 361],
  en_band: [936, 292],
  en_doors: [936, 282],
  en_check: [1201, 45],
  en_disc: [1066, 45],
  en_d8: [934, 415],
  en_d5: [934, 611],
  en_sheet: [2700, 860],
  en_sum: [936, 390],
  en_price: [2700, 860],
};
const LG = new URLSearchParams(location.search).get("l") || "fr",
  FR = LG === "fr",
  $ = (s) => document.querySelector(s);
const tr = (f, e) => (FR ? f : e);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  io = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  out = (x) => 1 - Math.pow(1 - clamp(x), 3.4),
  inn = (x) => Math.pow(clamp(x), 2.4),
  mix = (a, b, k) => a + (b - a) * k;
const io5 = (x) => {
  x = clamp(x);
  return x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2;
};
const seg = (t, a, b) => clamp((t - a) / (b - a)),
  H = (n) => {
    const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
  };
const INK = "#1a1310",
  EMB = "#ff5a1f",
  SOFT = "#a99f96",
  OK = "#1f7a45",
  WOOD = "#8a5a36";

/* ---- captions: each line slides in while the letters widen, like a door opening ---- */
const CAP = [
  [0.15, 3.5, ["Un client envoie sa demande."], ["A client sends a request."]],
  [
    3.7,
    7.0,
    ["52 pages à lire,", "62 portes à vérifier."],
    ["52 pages to read,", "62 doors to check."],
  ],
  [
    7.2,
    10.5,
    ["À la main : une journée.", "Parfois plusieurs."],
    ["By hand: a full day.", "Sometimes several."],
  ],
  [
    10.7,
    14.0,
    ["Faute de temps,", "des offres ne partent jamais."],
    ["Short of time,", "some quotes never go out."],
  ],
  [
    20.25,
    25.3,
    ["Collez la demande du client."],
    ["Paste the client's request."],
  ],
  [
    25.5,
    29.3,
    ["Cochez les PV, puis lancez."],
    ["Tick the approvals, then start."],
  ],
  [
    29.5,
    33.2,
    ["Artemis lit tout,", "exigence par exigence."],
    ["Artemis reads everything,", "requirement by requirement."],
  ],
  [
    33.4,
    38.0,
    ["Au lieu de deviner, il demande."],
    ["It asks instead of guessing."],
  ],
  [
    38.2,
    43.8,
    ["Un verdict pour chaque porte."],
    ["A verdict for every door."],
  ],
  [44, 51, ["Chaque réponse cite la page."], ["Every answer cites the page."]],
  [
    51.2,
    54.2,
    ["L'outil recontrôle", "chaque page citée."],
    ["The tool double-checks", "every page it cites."],
  ],
  [
    54.4,
    57.4,
    ["Votre deviseur relit,", "corrige et décide."],
    ["Your estimator reviews,", "corrects and decides."],
  ],
  [57.6, 62.2, ["Le bordereau est rempli."], ["The schedule is filled in."]],
  [62.4, 67.4, ["Prochaine étape : le chiffrage."], ["Coming next: pricing."]],
  [
    67.6,
    73,
    ["62 portes, 52 pages :", "<b id=n>11</b> minutes."],
    ["62 doors, 52 pages:", "<b id=n>11</b> minutes."],
  ],
];
const END = 78.5;
const caps = CAP.map(([a, b, f, e]) => {
  const d = document.createElement("div");
  d.className = "a cap";
  d.innerHTML = tr(f, e)
    .map((l) => `<div><span>${l}</span></div>`)
    .join("");
  $("#caps").append(d);
  return { a, b, d, s: [...d.querySelectorAll("span")] };
});
const doCaps = (t) => {
  for (const c of caps) {
    const on = t >= c.a && t < c.b + 0.4;
    c.d.style.display = on ? "" : "none";
    if (!on) continue;
    c.d.style.color =
      c.a > 10 && c.a < 12 ? (t > 13.35 ? "#f2f1ea" : INK) : INK;
    c.s.forEach((s, i) => {
      const k = out((t - c.a - i * 0.12) / 0.85),
        o = inn((t - c.b - i * 0.05) / 0.32);
      s.style.transform = `translateY(${(1 - k) * 108 - o * 112}%)`;
      s.style.fontStretch =
        mix(74, 114, out((t - c.a - i * 0.12) / 1.15)) + "%";
    });
  }
};

/* ---- the points ---- */
const N = 3400,
  cx = $("#pts").getContext("2d");
const S = {
  page(t) {
    const p = [];
    const x = 620,
      y = 270,
      w = 680,
      h = 900;
    for (let i = 0; i <= 56; i++)
      for (const yy of [y, y + h]) p.push([x + (w * i) / 56, yy, 2.6, INK]);
    for (let i = 1; i < 75; i++)
      for (const xx of [x, x + w]) p.push([xx, y + (h * i) / 75, 2.6, INK]);
    for (let r = 0; r < 27; r++) {
      const n = r % 6 === 5 ? 0 : r < 1 ? 20 : 34 + Math.floor(H(r) * 18);
      for (let i = 0; i < n; i++)
        p.push([
          x + 52 + i * 11.2,
          y + 60 + r * 31,
          r < 1 ? 5.2 : 3.3,
          r < 1 ? EMB : INK,
        ]);
    }
    return p;
  },
  pages(t) {
    const p = [];
    for (let n = 0; n < 52; n++) {
      const x = 118 + (n % 13) * 130,
        y = 330 + Math.floor(n / 13) * 180,
        w = 96,
        h = 138;
      for (let i = 0; i <= 10; i++)
        p.push(
          [x + (w * i) / 10, y, 2.3, INK],
          [x + (w * i) / 10, y + h, 2.3, INK],
        );
      for (let i = 1; i < 14; i++)
        p.push(
          [x, y + (h * i) / 14, 2.3, INK],
          [x + w, y + (h * i) / 14, 2.3, INK],
        );
      for (let r = 0; r < 6; r++) {
        const m = 1 + Math.floor(H(n * 7 + r) * 3);
        for (let i = 0; i < m; i++)
          p.push([x + 18 + i * 20, y + 22 + r * 19, 3.4, SOFT]);
      }
    }
    return p;
  },
  doors(done) {
    return () => {
      const p = [];
      for (let n = 0; n < 62; n++) {
        const cl = 16,
          x = 116 + (n % cl) * 107.5,
          y = 330 + Math.floor(n / cl) * (done ? 143 : 178),
          w = 70,
          h = done ? 116 : 146,
          k = done ? clamp(done(n)) : 0,
          c = k > 0.5 ? INK : done ? SOFT : INK;
        for (let i = 0; i <= 9; i++) p.push([x + (w * i) / 9, y, 3.6, c]);
        for (let i = 1; i <= 15; i++)
          p.push(
            [x, y + (h * i) / 15, 3.6, c],
            [x + w, y + (h * i) / 15, 3.6, c],
          );
        for (let i = 1; i < 9; i++)
          p.push([
            x + (w * i) / 9,
            y + h * 0.55,
            2 + 3.4 * k,
            k > 0.5 ? EMB : SOFT,
          ]);
      }
      return p;
    };
  },
  clock(t) {
    const p = [],
      X = 960,
      Y = 690,
      R = 335;
    for (let i = 0; i < 260; i++)
      for (const r of [R, R - 11]) {
        const a = (i / 260) * 6.2832;
        p.push([X + r * Math.cos(a), Y + r * Math.sin(a), 3.6, INK]);
      }
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 6; j++) {
        const a = (i / 12) * 6.2832,
          r = R - 34 - j * 9;
        p.push([X + r * Math.cos(a), Y + r * Math.sin(a), 4, INK]);
      }
    const u = t - 7.4,
      m = u * 1.9 * 6.2832 - 1.57,
      h = m / 12 - 1.2;
    for (let j = 0; j < 30; j++)
      for (const o of [-5, 5]) {
        const r = j * 9;
        p.push([
          X + r * Math.cos(m) - o * Math.sin(m),
          Y + r * Math.sin(m) + o * Math.cos(m),
          4.6,
          EMB,
        ]);
        if (j < 19)
          p.push([
            X + r * Math.cos(h) - o * 1.3 * Math.sin(h),
            Y + r * Math.sin(h) + o * 1.3 * Math.cos(h),
            6,
            INK,
          ]);
      }
    // hours already gone
    for (let i = 0; i < 420; i++) {
      const a = (i / 420) * 6.2832 * clamp(u / 3) - 1.57,
        r = 70 + H(i) * 200;
      p.push([X + r * Math.cos(a), Y + r * Math.sin(a), 2.4, SOFT]);
    }
    return p;
  },
  mails(t) {
    const p = [];
    for (let n = 0; n < 8; n++) {
      const x = 118 + (n % 4) * 435,
        y = 370 + Math.floor(n / 4) * 330,
        w = 370,
        h = 240,
        sent = n === 0 || n === 3 || n === 5,
        c = sent ? EMB : INK;
      for (let i = 0; i <= 44; i++)
        p.push(
          [x + (w * i) / 44, y, 4, c, n],
          [x + (w * i) / 44, y + h, 4, c, n],
        );
      for (let i = 1; i < 29; i++)
        p.push(
          [x, y + (h * i) / 29, 4, c, n],
          [x + w, y + (h * i) / 29, 4, c, n],
        );
      for (let i = 1; i < 23; i++)
        p.push(
          [x + ((w / 2) * i) / 23, y + (h * 0.56 * i) / 23, 4, c, n],
          [x + w - ((w / 2) * i) / 23, y + (h * 0.56 * i) / 23, 4, c, n],
        );
      if (sent)
        for (let j = 0; j < 9; j++)
          for (let i = 0; i < 20; i++)
            p.push([x + 90 + i * 10, y + h * 0.62 + j * 8, 0, c, n]);
      else
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < 24; i++)
            p.push([x + 60 + i * 11, y + h * 0.66 + r * 22, 3, SOFT, n]);
    }
    return p;
  },
  read(t) {
    const p = [],
      sx = mix(60, 1880, io(seg(t, 30.3, 32.9)));
    for (let n = 0; n < 3; n++) {
      const x = 118 + n * 580,
        y = 350,
        w = 524,
        h = 800;
      for (let i = 0; i <= 44; i++) p.push([x + (w * i) / 44, y, 2.6, INK]);
      for (let i = 1; i < 60; i++)
        p.push(
          [x, y + (h * i) / 60, 2.6, INK],
          [x + w, y + (h * i) / 60, 2.6, INK],
        );
      for (let r = 0; r < 20; r++) {
        const m = r % 7 === 6 ? 0 : 26 + Math.floor(H(n * 31 + r) * 14),
          key = H(n * 17 + r * 3) > 0.66,
          ks = Math.floor(H(r + n) * 12);
        for (let i = 0; i < m; i++) {
          const px = x + 40 + i * 11.4,
            hot = key && i >= ks && i < ks + 13 && px < sx,
            near = Math.exp(-((px - sx) ** 2) / 1800);
          p.push([
            px,
            y + 48 + r * 35,
            (hot ? 5.6 : 3.2) + near * 3.4,
            hot ? EMB : near > 0.4 ? "#ff8a45" : px < sx ? SOFT : INK,
          ]);
        }
      }
    }
    return p;
  },
  refs(t) {
    const p = [];
    for (let n = 0; n < 15; n++) {
      const x = 122 + (n % 8) * 215,
        y = 560 + Math.floor(n / 8) * 250,
        w = 150,
        h = 200,
        k = clamp((t - 51.9 - n * 0.1) / 0.15),
        c = k > 0.5 ? OK : SOFT;
      for (let i = 0; i <= 15; i++)
        p.push(
          [x + (w * i) / 15, y, 3.2, c],
          [x + (w * i) / 15, y + h, 3.2, c],
        );
      for (let i = 1; i < 20; i++)
        p.push(
          [x, y + (h * i) / 20, 3.2, c],
          [x + w, y + (h * i) / 20, 3.2, c],
        );
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 9; i++)
          p.push([x + 27 + i * 12, y + 30 + r * 16, 2.4, SOFT]);
      for (let i = 0; i < 9; i++)
        p.push([x + 45 + i * 3.6, y + 130 + i * 4.4, 5.4 * k, OK]);
      for (let i = 0; i < 16; i++)
        p.push([x + 77 + i * 3, y + 165 - i * 5, 5.4 * k, OK]);
    }
    return p;
  },
  tick(t) {
    const p = [],
      x = 1330,
      y = 330,
      w = 420,
      h = 760;
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i <= 30; i++)
        p.push([x + (w * i) / 30, y + j * 14, 6, INK]);
      for (let i = 1; i < 55; i++)
        p.push(
          [x + j * 14, y + i * 14, 6, INK],
          [x + w - j * 14, y + i * 14, 6, INK],
        );
    }
    const k = io(seg(t, 55.2, 56.1)),
      T = 110;
    for (let i = 0; i < T; i++) {
      const u = i / T,
        on = u < k;
      const a =
        u < 0.34
          ? [mix(x + 110, x + 185, u / 0.34), mix(y + 400, y + 490, u / 0.34)]
          : [
              mix(x + 185, x + 325, (u - 0.34) / 0.66),
              mix(y + 490, y + 270, (u - 0.34) / 0.66),
            ];
      for (const o of [-14, 0, 14]) p.push([a[0], a[1] + o, on ? 9 : 0, OK]);
    }
    return p;
  },
  logo(t) {
    const p = [],
      u = 6.5,
      x = 960 - 20 * u,
      y = 130,
      g = 11.2,
      dot = (a, b, w, h, c, r) => {
        const nx = Math.round((w * u) / g),
          ny = Math.round((h * u) / g);
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < ny; j++)
            p.push([
              x + a * u + ((i + 0.5) * w * u) / nx,
              y + b * u + ((j + 0.5) * h * u) / ny,
              r,
              c,
            ]);
      };
    dot(0, 0, 40, 7, INK, 5.4);
    dot(0, 7, 7, 41, INK, 5.4);
    dot(33, 7, 7, 41, INK, 5.4);
    dot(7, 25, 26, 8, EMB, 5.8);
    return p;
  },
};
const count = (t) => (n) => seg(t, 68.3, 71.3) * 62 - n;
let tt = 0;
const doneDoors = S.doors((n) => count(tt)(n));
// [time the shape starts to form, seconds it takes, shape]
const SH = [
  [-0.6, 1.9, S.page],
  [3.4, 1.2, S.pages],
  [5.2, 1.3, S.doors()],
  [6.9, 1.3, S.clock],
  [10.4, 1.2, S.mails],
  [29.3, 1.0, S.read],
  [51, 1.0, S.refs],
  [54.2, 1.1, S.tick],
  [67.3, 1.2, doneDoors],
  [73, 1.4, S.logo],
];
const SHOW = [
  [0, 14.4],
  [29.3, 33.4],
  [51, 57.6],
  [67.3, 80],
];
const scatter = (i) => [H(i) * 2200 - 140, H(i + 0.5) * 1300 - 110, 0, INK];
// Each point keeps its rank in every shape, ranks run left to right: a morph is a sweep, never a crossing.
const rank = Array.from({ length: N }, (_, i) => (i * 2027) % N);
const full = (f, t) => {
  const p = f(t),
    o = new Array(N);
  for (let i = 0; i < N; i++)
    o[i] =
      i < p.length
        ? p[i]
        : p[(i * 7919) % p.length].slice(0, 2).concat([0, INK]);
  return o;
};
const disc = (list) => {
  for (const [c, a] of list) {
    cx.fillStyle = c;
    cx.beginPath();
    for (const [x, y, r] of a) {
      cx.moveTo(x + r, y);
      cx.arc(x, y, r, 0, 6.2832);
    }
    cx.fill();
  }
};
const points = (t) => {
  tt = t;
  cx.clearRect(0, 0, 1920, 1080);
  const night = seg(t, 12.8, 14.3);
  if (night > 0 && t < 21) {
    const g = 24,
      a = [];
    for (let j = 0; j < 46; j++)
      for (let i = -1; i < 82; i++) {
        const x = (i + (j % 2) / 2) * g,
          y = j * g,
          w =
            Math.sin(x * 0.006 + t * 1.4) * 90 +
            Math.sin(x * 0.017 - t * 2) * 46,
          k = clamp((y - mix(1500, -420, night) + w) / 420),
          r = Math.pow(k, 1.2) * g * 0.8;
        if (r > 0.5) a.push([x, y, r]);
      }
    disc([["#080504", a]]);
    if (night >= 1) {
      cx.fillStyle = "#080504";
      cx.fillRect(0, 0, 1920, 1080);
    }
  }
  if (!SHOW.some(([a, b]) => t >= a && t < b)) return;
  let q = 0;
  for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) q = i;
  const [t0, d, f] = SH[q],
    first = [0, 5, 6, 8].includes(q),
    k = (t - t0) / d,
    B = full(f, t),
    A = k >= 1.02 ? null : first ? null : full(SH[q - 1][2], t);
  const by = new Map(),
    fade =
      t > 33 && t < 34
        ? 1 - seg(t, 33, 33.35)
        : t > 57.1 && t < 58
          ? 1 - seg(t, 57.1, 57.5)
          : 1;
  for (let i = 0; i < N; i++) {
    let [x, y, r, c, n] = B[i];
    if (k < 1.02) {
      const a = first ? scatter(i) : A[i],
        u = io5((k - (rank[i] / N) * 0.3) / 0.7),
        s = Math.sin(u * 3.1416),
        z = H(i + 0.3) - 0.5;
      x = mix(a[0], x, u) + s * z * 150;
      y = mix(a[1], y, u) + s * (H(i + 0.7) - 0.5) * 190;
      r = mix(a[2], r, u) + s * (r + a[2] ? 0.8 : 0);
      if (u < 0.5) c = a[3];
    }
    if (q === 4 && n !== undefined) {
      const sent = n === 0 || n === 3 || n === 5,
        b = 11.9 + H(n) * 0.5 + H(i) * 1.2,
        u = t - b;
      if (sent) {
        const e = inn(seg(t, 11.7 + n * 0.06, 12.7 + n * 0.06));
        x += e * 2100;
      } else if (u > 0) {
        c = u < 0.25 ? "#ffd592" : u < 0.8 ? "#ff8a35" : "#d9481a";
        y -= u * u * 170 + u * 60;
        x += Math.sin(u * 5 + i) * 26 * u + (H(i + 0.1) - 0.5) * 70 * u;
        r = Math.max(0, r * 1.25 * (1 - u / 1.9));
      }
    }
    r *= fade;
    if (r < 0.15) continue;
    if (!by.has(c)) by.set(c, []);
    by.get(c).push([x, y, r]);
  }
  disc(by);
  if (q === 5) {
    const e = seg(t, 30.3, 32.9);
    if (e > 0 && e < 1) {
      cx.fillStyle = EMB;
      cx.fillRect(mix(60, 1880, io(e)), 330, 5, 750);
    }
  }
};

/* ---- the fire and its door ---- */
const fire = Fire($("#fire"));
fire.resize();
let ft = -1;
const door = $("#door"),
  [dl, dr] = document.querySelectorAll(".lf");
$("#dp").innerHTML = tr(
  "Vos portes coupe-feu,<br>vérifiées une par une.",
  "Your fire doors,<br>checked one by one.",
);
const F0 = 13.6,
  OPEN = 18.85,
  THRU = 21;
const flames = (t) => {
  const on = t >= F0 && t < THRU;
  $("#fire").style.display = on ? "" : "none";
  door.style.display = on ? "" : "none";
  $("#room").style.display = on ? "" : "none";
  if (!on) {
    ft = -1;
    return;
  }
  const p = io(seg(t, OPEN, THRU)),
    sp = (a, b) => io((p - a) / (b - a)),
    max = Math.max(1920 / 800, (2 * (1080 - 465)) / 930) * 1.14,
    s = 1 + (max - 1) * Math.pow(sp(0.26, 0.95), 1.5),
    a = 100 * sp(0.04, 0.62),
    rise = (1 - out(seg(t, 14.1, 15.3))) * 960;
  const X = 960,
    Y = 1080 - 465 + rise,
    r = {
      left: X - 400 * s,
      right: X + 400 * s,
      top: Y - 465 * s,
      bottom: Y + 465 * s,
    };
  if (ft < 0) {
    fire.goal.src = 1;
    fire.goal.edge = 1.05;
    fire.goal.cold = 0.5;
    fire.goal.dim = 1;
    fire.snap();
    fire.warm(90);
  }
  fire.obstacle(r);
  fire.goal.dim = io(seg(t, 14.0, 14.9));
  fire.goal.edge = 1.1 * (1 - sp(0.1, 0.4));
  fire.snap();
  if (t > OPEN + 0.1 && t < OPEN + 1) fire.gust(0.9);
  const lx = 400 + 460 * Math.sin((t - 14) * 1.15),
    ly = 330 - 200 * Math.cos((t - 14) * 0.8);
  if (t > 15.2 && t < OPEN)
    fire.pointer(
      1530 + 190 * Math.sin(t * 2.1),
      640 + 170 * Math.cos(t * 1.7),
      14 * Math.cos(t * 2.1),
      -9 * Math.sin(t * 1.7),
      true,
    );
  else fire.leave();
  if (ft !== t) {
    fire.step(1 / 60);
    fire.step(1 / 60);
    ft = t;
  }
  fire.draw();
  $("#fire").style.opacity = io(seg(t, 13.9, 14.5));
  door.style.transform = `translateY(${rise}px) scale(${s})`;
  dl.style.transform = `rotateY(${a}deg)`;
  dr.style.transform = `rotateY(${-a}deg)`;
  dl.style.filter = dr.style.filter = `brightness(${1 + a / 60})`;
  const fl = 0.82 + 0.12 * Math.sin(t * 11) + 0.07 * Math.sin(t * 27);
  for (const [e, o] of [
    [dl, 0],
    [dr, 400],
  ]) {
    e.style.setProperty("--lx", lx - o + "px");
    e.style.setProperty("--ly", ly + "px");
    e.style.setProperty("--fl", fl);
  }
  $("#ond").style.opacity = 1 - sp(0.03, 0.16);
  $("#ond").style.visibility = a > 40 ? "hidden" : "";
  const press = Math.sin(3.1416 * seg(t, 18.55, 18.95));
  $("#db").style.transform =
    `translateY(${press * 9}px) scale(${1 - press * 0.014})`;
  $("#db").style.filter = `brightness(${1 + press * 0.15})`;
  const e = out(seg(t, 15.1, 16));
  $(".lg").style.transform = `translateX(${(1 - e) * -60}px)`;
  $(".lg").style.opacity = e;
  $("#dp").style.opacity = io(seg(t, 15.7, 16.4));
  $("#dp").style.fontStretch = mix(80, 108, out(seg(t, 15.7, 16.9))) + "%";
  const m = (v) => Math.max(0, v).toFixed(1) + "px";
  $("#room").style.clipPath =
    a < 0.3
      ? "inset(100% 50% 0 50%)"
      : `inset(${m(r.top)} ${m(1920 - r.right)} ${m(1080 - r.bottom)} ${m(r.left)})`;
};

/* ---- the real screens ---- */
const ui = $("#ui"),
  add = (cls, html = "") => {
    const d = document.createElement("div");
    d.className = "a " + cls;
    d.innerHTML = html;
    ui.append(d);
    return d;
  };
const items = [];
// A screen, or a part of it: crop [x, y, w, h] in its own pixels, k its scale on the film.
const pan = (n, bw, crop, k, X, Y, a, b, o = {}) => {
  const d = add("pan", `<img src="shots/${LG}_${n}.png">`),
    im = d.firstChild;
  d.style.cssText = `width:${crop[2] * k}px;height:${crop[3] * k}px;left:${X}px;top:${Y}px;${o.css || ""}`;
  im.style.cssText = `width:${bw * k}px;left:${-crop[0] * k}px;top:${-crop[1] * k}px`;
  items.push({ d, im, a, b, k, crop, o });
  return d;
};
const custom = (d, a, b, fn, o = {}) => items.push({ d, a, b, fn, o });
const box = window.BOX,
  W = (n) => box[`${LG}_${n}`];
const enter = (d, t, a, b, o) => {
  const k = out((t - a) / 0.95),
    e = inn((t - b + 0.3) / 0.3);
  d.style.opacity = clamp((t - a) / 0.22) * (1 - e);
  d.style.transform = `perspective(2400px) translateY(${(1 - k) * (o.dy ?? 170) - e * 70}px) translateX(${(1 - k) * (o.dx || 0)}px) rotateX(${(1 - k) * 13}deg) rotate(${o.rot || 0}deg)`;
};
const build = () => {
  pan("ask", 556, [0, 0, 556, 560], 1.8, 110, 250, 20.32, 25.5);
  for (let i = 0; i < 3; i++)
    pan(
      "files",
      556,
      [0, 200 + i * 57.4, 372, 57],
      1.75,
      1158,
      330 + i * 128,
      21.9 + i * 0.3,
      25.5,
      { dy: -260, rot: 0 },
    );
  pan("pv0", 556, [0, 0, 556, 471], 1.62, 110, 260, 25.5, 29.4, {
    css: "background:none;box-shadow:none",
  });
  pan("pv1", 556, [0, 0, 556, 471], 1.62, 110, 260, 27.0, 29.4, {
    hard: 1,
    css: "background:none;box-shadow:none",
  });
  pan(
    "go",
    W("go")[0],
    [0, 0, ...W("go")],
    720 / W("go")[0],
    1090,
    560,
    26,
    29.4,
  );
  const [qw, qh] = W("q0"),
    qk = 1.8;
  pan("q0", qw, [0, 0, qw, qh], qk, 110, 270, 33.4, 38.1);
  pan("q1", qw, [0, 0, qw, qh], qk, 110, 270, 35.9, 38.1, { hard: 1 });
  const [bw, bh] = W("band");
  pan("band", bw, [0, 0, bw, bh], 1700 / bw, 110, 270, 38.3, 41.2);
  const [tw, th] = W("doors");
  pan("doors", tw, [0, 0, tw, th], 1700 / tw, 110, 270, 41.12, 43.9);
  for (const [n, a, b] of [
    ["check", 51.4, 54.4],
    ["disc", 54.6, 57.5],
  ]) {
    const [w, h] = W(n),
      k = Math.min(n === "disc" ? 1130 / w : 1700 / w, 1.75);
    pan(n, w, [0, 0, w, h], k, 110, n === "disc" ? 480 : 390, a, b, {
      dy: 60,
      css: "background:none;box-shadow:none",
    });
  }
  for (const [n, a, b] of [
    ["sheet", 57.7, 62.3],
    ["price", 62.5, 67.4],
  ]) {
    const [w] = W(n),
      k = 1.6,
      d = pan(
        n,
        w,
        [0, 60, 1810 / k, 540],
        k,
        110,
        250,
        a,
        b,
        n === "price" ? { css: "filter:grayscale(1) opacity(.62)" } : {},
      );
    items.at(-1).pan = (t) =>
      io(seg(t, a + 1.2, b - 1.1)) * (w * k - 1810 + 40);
  }
};
const tone = { ok: OK, cmp: "#a8560a" };
const X0 = 96,
  Y0 = 40,
  w = 224,
  hh = 532,
  B0 = Y0 + hh,
  both = (f) => f(X0) + f(X0 + w);
const doorSvg = (
  id,
) => `<svg viewBox="0 0 640 600" width="100%" style="overflow:visible;display:block"><defs><pattern id="wd${id}" width="16" height="532" patternUnits="userSpaceOnUse" x="96"><rect width="16" height="532" fill="#b98457"/><path d="M4 0V532M11 0V532" stroke="#a87248" stroke-width="2"/><path d="M15.500 0V532" stroke="#8f5c37"/></pattern></defs>
<path fill="${INK}" d="M76 579V20H564V579H544V40H96V579z"/><path fill="${INK}" d="M20 579H620v3H20z"/>${both((x) => `<path fill="url(#wd${id})" stroke="${INK}" stroke-width="1.500" fill-rule="evenodd" d="M${x} 40h224v532h-224z"/><rect x="${x + 74}" y="118" width="76" height="227" fill="#0b0605"/><g class="gl" transform="translate(${x + 74} 118)"></g><rect class="p-oculus" x="${x + 74}" y="118" width="76" height="227" fill="none" stroke="${INK}" stroke-width="2"/>`)}
${both((x) => {
  const r = x > 96,
    a = r ? x + 132 : x + 14;
  return `<path d="M${r ? a : a + 78} 60L${r ? a - 60 : a + 138} 44" stroke="${INK}" stroke-width="2"/><rect class="p-ferme" x="${a}" y="50" width="78" height="20" fill="#cfcabd" stroke="${INK}" stroke-width="2"/>`;
})}
${both((x) => `<rect x="${x + 16}" y="366" width="192" height="19" fill="${EMB}"/><rect x="${x + 12}" y="357" width="18" height="37" fill="#2a1d17"/><rect x="${x + 194}" y="357" width="18" height="37" fill="#2a1d17"/>`)}</svg>`;
const glow = (d, t) =>
  d.querySelectorAll(".gl").forEach((g, s) => {
    let h = "";
    for (let y = 224; y > 0; y -= 6)
      for (let x = 3; x < 76; x += 6) {
        const v = clamp(
          1.15 -
            ((227 - y) / 227) * 1.05 +
            0.42 *
              Math.sin(x * 0.62 + t * 4 + s * 3) *
              Math.sin(y * 0.34 + t * 6.5 + s * 5),
        );
        if (v > 0.1)
          h += `<circle cx="${x}" cy="${y}" r="${(2.5 * v).toFixed(1)}" fill="${v > 0.85 ? "#ffd592" : v > 0.55 ? "#ff8a35" : "#c43c14"}"/>`;
      }
    g.innerHTML = h;
  });
const lit = (d, k, c, t) =>
  d.querySelectorAll("rect[class]").forEach((e) => {
    const on = e.className.baseVal === "p-" + k;
    e.setAttribute("stroke", on ? c : INK);
    e.setAttribute(
      "stroke-width",
      on ? 5 + 2.5 * Math.abs(Math.sin(t * 3)) : 2,
    );
  });
const mk = (ok) =>
  `<svg viewBox="0 0 20 24"><path d="M0 24V0h20v24h-3V3H3v21z" fill="currentColor"/><path d="${ok ? "M5.5 13l3.4 3.6L14.800 9" : "M5 14c2-4 3.600-3 5-1.400s3 2.400 5-1.600"}" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>`;
const extras = () => {
  const d1 = add("", doorSvg("a"));
  d1.style.cssText = "left:1190px;top:330px;width:660px";
  custom(d1, 33.7, 38.1, (t) => {
    glow(d1, t);
    lit(d1, "ferme", tone.cmp, t);
  });
  const d2 = add("", doorSvg("b"));
  d2.style.cssText = "left:90px;top:330px;width:760px";
  custom(d2, 44, 51.1, (t) => {
    glow(d2, t);
    const q = t < 47.4;
    lit(d2, q ? "oculus" : "ferme", q ? OK : tone.cmp, t);
  });
  const Q = [
    [
      44.7,
      "oculus",
      tr("Demandé : vitrage de 30 × 90 cm", "Requested: 30 × 90 cm glazing"),
      "§ 4.4",
      1,
      11,
      tr(
        "400 × 1200 mm au plus par vantail.",
        "400 × 1200 mm at most per leaf.",
      ),
      1,
    ],
    [
      47.4,
      "ferme",
      tr("Demandé : ventouses magnétiques", "Requested: magnetic hold-opens"),
      "§ 4.7",
      11,
      21,
      tr(
        "Aucune ventouse prévue. Alternative : ferme-porte Fermo 98 EMF.",
        "No magnet allowed. Alternative: Fermo 98 EMF door closer.",
      ),
      0,
    ],
  ];
  const sh = add("sheet");
  sh.style.cssText += "left:1010px;top:350px";
  const wire = add(
      "wire",
      `<svg width="1920" height="1080" style="overflow:visible"><path fill="none" stroke-width="6"/><circle r="12"/></svg>`,
    ),
    rq = add("rq");
  rq.style.cssText = "left:1010px;top:270px;white-space:nowrap";
  custom(sh, 44.2, 51.1, (t) => {
    const q = t < 47.4 ? Q[0] : Q[1],
      u = t - q[0],
      ok = q[7],
      c = ok ? OK : tone.cmp,
      n = Math.round(mix(q[4], q[5], io(u / 0.8))),
      hl = io((u - 0.95) / 0.9) * 100;
    const flip = u > 0 && u < 0.8 ? Math.abs(Math.sin(u * 14)) * 5 : 0;
    sh.innerHTML = `<div class="h"><span>ATG 9114</span><span>page <b>${n}</b></span></div><i></i><i style="width:64%"></i><div class="rf">${u > 0.7 ? q[3] : "&nbsp;"}</div><div class="q" style="min-height:174px;opacity:${io((u - 0.6) / 0.3)}"><mark style="background:linear-gradient(${c}3d,${c}3d) 0 0/${hl}% 100% no-repeat">${q[6]}</mark></div><i></i><i style="width:80%"></i><div class="vd" style="color:${c};opacity:${io((u - 1.7) / 0.25)};transform:scale(${mix(1.5, 1, out((u - 1.7) / 0.4))});transform-origin:0 50%">${mk(ok)}${ok ? "OK" : tr("Compromis", "Compromise")}</div>`;
    sh.style.rotate = `x ${-flip}deg`;
    rq.textContent = q[2];
    rq.style.opacity =
      clamp(u / 0.25) *
      (1 - seg(t, 50.8, 51.1)) *
      (q === Q[0] ? 1 - seg(t, 47.2, 47.4) : 1);
    rq.style.color = c;
    const s = 760 / 640,
      a =
        q[1] === "oculus"
          ? [90 + 470 * s, 330 + 232 * s]
          : [90 + 530 * s, 330 + 60 * s],
      yy = 594,
      m = 930,
      p = wire.querySelector("path"),
      l = io((u - 0.2) / 0.7);
    p.setAttribute("d", `M${a[0]} ${a[1]}H${m}V${yy}H1008`);
    const L = p.getTotalLength();
    p.style.strokeDasharray = L;
    p.style.strokeDashoffset = L * (1 - l);
    p.setAttribute("stroke", c);
    const o = wire.querySelector("circle");
    o.setAttribute("cx", a[0]);
    o.setAttribute("cy", a[1]);
    o.setAttribute("fill", c);
    wire.style.opacity = (u > 0.15 ? 1 : 0) * (1 - seg(t, 50.8, 51.1));
  });
  const tape = add("");
  tape.id = "tape";
  tape.innerHTML =
    "<div>" +
    `<span>${tr("En cours de développement", "In development")}</span>`.repeat(
      6,
    ) +
    "</div>";
  custom(
    tape,
    63.3,
    67.4,
    (t) => {
      tape.style.opacity = 1 - seg(t, 67.1, 67.4);
      tape.style.transform = `translate(${(1 - out((t - 63.3) / 0.7)) * 2100}px,590px) rotate(-3.500deg)`;
      tape.querySelectorAll("span").forEach((s) => {
        s.style.transform = `translateX(${-(t - 63.3) * 46}px)`;
      });
    },
    { raw: 1 },
  );
  const tl = add(
    "lab",
    tr(
      "Le chiffrage à partir de vos grilles de prix.",
      "Pricing from your own price grids.",
    ),
  );
  tl.style.cssText =
    "left:110px;top:985px;font-size:44px;background:var(--pale);padding:10px 26px 12px;margin-left:-26px";
  custom(tl, 64.2, 67.4, () => {}, { dy: 60 });
  const sc = add("");
  sc.style.cssText = "left:110px;top:930px;width:1700px;height:130px";
  custom(
    sc,
    69.2,
    73,
    (t) => {
      const k = io(seg(t, 69.6, 71.6));
      let h = "";
      for (let i = 0; i <= 96; i++)
        if (i / 96 < k)
          h += `<div class="a" style="left:${(i / 96) * 1700}px;top:10px;width:3px;height:40px;background:#1a131055"></div>`;
      sc.innerHTML =
        h +
        `<div class="a" style="left:0;top:0;width:39px;height:60px;background:${EMB}"></div><div class="a lab" style="left:0;top:72px">${tr("11 min avec Artemis", "11 min with Artemis")}</div><div class="a lab" style="right:0;top:72px;color:var(--soft);opacity:${io((k - 0.8) / 0.2)}">${tr("Une journée de 8 h, à la même échelle", "An 8-hour day, at the same scale")}</div>`;
    },
    { dy: 40 },
  );
  const nm = add("", "Artemis");
  nm.style.cssText =
    "left:0;right:0;top:470px;text-align:center;font-weight:670;font-size:170px;line-height:1.1;letter-spacing:-.04em";
  custom(
    nm,
    74,
    99,
    (t) => {
      nm.style.fontStretch = mix(72, 116, out((t - 74) / 1.3)) + "%";
    },
    { dy: 60 },
  );
  const l2 = add(
    "",
    tr("Montrez-nous un de vos dossiers.", "Show us one of your projects."),
  );
  l2.style.cssText =
    "left:0;right:0;top:680px;text-align:center;font-weight:600;font-size:62px;font-stretch:106%;letter-spacing:-.02em";
  custom(l2, 74.5, 99, () => {}, { dy: 60 });
  const em = add(
    "plaque",
    "<i></i><i></i><i></i><i></i><span>ibishev@artemis-tech.be</span>",
  );
  em.id = "pl";
  custom(
    em,
    75,
    99,
    (t) => {
      em.style.setProperty(
        "--px",
        mix(-200, 1100, io(seg(t, 75.2, 78.2))) + "px",
      );
      em.style.setProperty("--py", "30px");
      em.querySelectorAll("i").forEach((s) => {
        s.style.rotate = 90 * io5(seg(t, 75.5, 76.5)) + "deg";
      });
    },
    { dy: 80 },
  );
};
const screens = (t) => {
  for (const it of items) {
    const on = t >= it.a && t < it.b;
    it.d.style.display = on ? "" : "none";
    if (!on) continue;
    if (it.o.hard)
      ((it.d.style.opacity = 1 - inn((t - it.b + 0.3) / 0.3)),
        (it.d.style.transform = `perspective(2400px) translateY(${-inn((t - it.b + 0.3) / 0.3) * 70}px)`));
    else if (!it.o.raw) enter(it.d, t, it.a, it.b, it.o);
    if (it.pan) it.im.style.left = -it.pan(t) + "px";
    it.fn?.(t);
  }
  document.querySelectorAll(".rq,.wire").forEach((e) => {
    e.style.display = t > 44.2 && t < 51.1 ? "" : "none";
  });
};

/* ---- the pointer: [time, x, y], and its clicks ---- */
const M = [
    [25.9, 1250, 1150],
    [26.9, 162, 836],
    [27.2, 162, 836],
    [28.2, 1500, 632],
    [29, 1500, 632],
    [29.4, 1560, 760],
    [34.6, 1100, 1150],
    [35.8, 178, 270 + (FR ? 178 : 154) * 1.8],
    [36.6, 178, 270 + (FR ? 178 : 154) * 1.8],
    [37.8, 520, 1160],
  ],
  C = [26.98, 28.4, 35.88];
const pointer = (t) => {
  let q = null;
  for (let i = 0; i < M.length - 1; i++)
    if (t >= M[i][0] && t < M[i + 1][0] && i !== 5) {
      const k = io5((t - M[i][0]) / (M[i + 1][0] - M[i][0]));
      q = [mix(M[i][1], M[i + 1][1], k), mix(M[i][2], M[i + 1][2], k)];
    }
  const c = C.find((c) => t >= c && t < c + 0.55),
    s = c ? 1 - 0.16 * Math.sin(3.1416 * clamp((t - c) / 0.22)) : 1;
  $("#cur").style.display = q ? "" : "none";
  if (q)
    $("#cur").style.transform =
      `translate(${q[0] - 10}px,${q[1] - 5}px) scale(${s})`;
  const r = $("#rip");
  r.style.display = c && q ? "" : "none";
  if (c && q) {
    const k = out((t - c) / 0.55),
      R = 14 + 70 * k;
    r.style.cssText += `;width:${2 * R}px;height:${2 * R}px;left:${q[0] - R}px;top:${q[1] - R}px;opacity:${1 - k}`;
  }
};

window.seek = (t) => {
  points(t);
  flames(t);
  doCaps(t);
  screens(t);
  pointer(t);
  const n = $("#n");
  if (n) n.textContent = Math.round(seg(t, 68.3, 71.3) * 11);
  $("#note").style.opacity = io(seg(t, 21.2, 21.6)) * (1 - seg(t, 67, 67.3));
};
$("#note").textContent = tr(
  "Exemple fictif : chantier, PV et produits inventés",
  "Made-up example: site, approvals and products are invented",
);
window.ready = (async () => {
  build();
  extras();
  await document.fonts.load("600 40px Archivo");
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode()));
  seek(0);
  return END;
})();
