{
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FR = document.documentElement.lang === "fr",
    tr = (fr, en) => (FR ? fr : en);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const span = (p, a, b) => ease((p - a) / (b - a));

  const fire = Fire($("#fire"));

  let gliding = 0;
  const glide = (y, ms) => {
    if (still) return scrollTo(0, y);
    const y0 = scrollY,
      t0 = performance.now(),
      id = ++gliding;
    const go = (t) => {
      if (id !== gliding) return;
      const k = clamp((t - t0) / ms);
      scrollTo(
        0,
        y0 +
          (y - y0) * (k < 0.5 ? 4 * k ** 3 : 1 - Math.pow(-2 * k + 2, 3) / 2),
      );
      if (k < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  };
  for (const e of ["wheel", "touchstart", "keydown"])
    addEventListener(e, () => gliding++, { passive: true });
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href"),
        el = $(id);
      if (!el) return;
      e.preventDefault();
      gliding++;
      const y =
        id === "#demo" || id === "#accueil"
          ? 0
          : id === "#contact"
            ? el.offsetTop + el.offsetHeight - innerHeight
            : el.getBoundingClientRect().top +
              scrollY -
              (id === "#couches" || id === "#equipe" ? 100 : 0);
      glide(y, 900 + Math.min(900, Math.abs(y - scrollY) / 5));
      if (a.className === "skip") $("#play").focus({ preventScroll: true });
    }),
  );

  /* ---------- the demo and its chapters ---------- */
  const film = $("#film"),
    figure = $(".film"),
    END = 76.4;
  const chapters = [
    [tr("Le problème", "The problem"), 0],
    [tr("La demande", "The request"), 18.4],
    [tr("Les questions", "The questions"), 31.4],
    [tr("Les verdicts", "The verdicts"), 36.2],
    [tr("Le bordereau", "The schedule"), 55.6],
    [tr("Le chiffrage, en cours", "Pricing, in progress"), 60.4],
  ];
  $("#chaps").innerHTML = chapters
    .map(([n]) => `<button type="button">${n}</button>`)
    .join("");
  const chapButtons = $$("#chaps button");
  let asked = false;
  const play = () => film.play().catch(() => {});
  const toggle = () => {
    asked = true;
    film.paused ? play() : film.pause();
  };
  $("#play").addEventListener("click", toggle);
  film.addEventListener("click", toggle);
  chapButtons.forEach((b, i) =>
    b.addEventListener("click", () => {
      asked = true;
      film.currentTime = chapters[i][1] + 0.05;
      play();
    }),
  );
  for (const e of ["play", "pause", "ended"])
    film.addEventListener(e, () => {
      figure.classList.toggle("run", !film.paused);
      $("#play").setAttribute(
        "aria-label",
        film.paused
          ? tr("Lire la démo", "Play the demo")
          : tr("Mettre en pause", "Pause"),
      );
    });
  const mark = () => {
    let now = -1;
    chapters.forEach(([, t], i) => {
      const end = chapters[i + 1]?.[1] ?? END,
        k = clamp((film.currentTime - t) / (end - t));
      chapButtons[i].style.setProperty("--k", k);
      if (film.currentTime >= t) now = i;
    });
    chapButtons.forEach((b, i) => {
      const on = i === now && film.currentTime > 0;
      if (
        on &&
        !b.classList.contains("on") &&
        b.parentNode.scrollWidth > b.parentNode.clientWidth
      )
        b.parentNode.scrollTo({ left: b.offsetLeft - 20, behavior: "smooth" });
      b.classList.toggle("on", on);
    });
  };
  film.addEventListener("timeupdate", mark);
  $("#full").addEventListener("click", () => {
    (
      film.requestFullscreen?.() ??
      Promise.resolve(film.webkitEnterFullscreen?.())
    )?.catch?.(() => {});
  });
  // The film starts by itself once the visitor is in the room, and waits when they leave, unless they took the controls.
  const filmWatch = () => {
    if (still || asked) return;
    const r = figure.getBoundingClientRect(),
      here = r.top < innerHeight * 0.62 && r.bottom > innerHeight * 0.35;
    if (here && film.paused && !film.ended) play();
    else if (!here && !film.paused) film.pause();
  };

  /* ---------- one door, inspected (doors 5 + 6 of the tool's made-up example) ---------- */
  // key, requirement, verdict is OK, what the PV says, paragraph, page
  const checks = [
    [
      "feu",
      tr("Porte double, RF 1 h", "Double door, RF 1 h"),
      1,
      tr(
        "Double EI₁ 60 admise, vantaux de 60 mm.",
        "Double EI₁ 60 allowed, 60 mm leaves.",
      ),
      "§ 4.1.2",
      6,
    ],
    [
      "oculus",
      tr(
        "Vitrage de 30 × 90 cm dans chaque vantail",
        "30 × 90 cm glazing in each leaf",
      ),
      1,
      tr(
        "400 × 1200 mm au plus par vantail.",
        "400 × 1200 mm at most per leaf.",
      ),
      "§ 4.4",
      11,
    ],
    [
      "barre",
      tr("Barres antipanique", "Panic bars"),
      1,
      tr(
        "Barre Exito 100 listée, avec sélecteur de fermeture obligatoire.",
        "Exito 100 bar listed, with a mandatory door coordinator.",
      ),
      "§ 4.6.3",
      20,
    ],
    [
      "ferme",
      tr("Ventouses magnétiques", "Magnetic hold-opens"),
      0,
      tr(
        "Aucune ventouse prévue. Alternative du PV : le ferme-porte Fermo 98 EMF, libéré par la détection incendie.",
        "No magnet allowed. Alternative in the approval: the Fermo 98 EMF door closer, released by fire detection.",
      ),
      "§ 4.7",
      21,
    ],
    [
      "jeu",
      tr("Détalonnage de 5 mm", "5 mm undercut"),
      1,
      tr("8 mm au plus sous la porte.", "8 mm at most under the door."),
      "§ 4.3",
      9,
    ],
  ];
  const tone = (ok) => `--c:var(--${ok ? "ok" : "cmp"})`;
  const icon = (ok) =>
    `<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M0 24V0h20v24h-3V3H3v21z" fill="currentColor"/><path d="${ok ? "M5.5 13l3.4 3.6L14.8 9" : "M5 14c2-4 3.6-3 5-1.400s3 2.400 5-1.600"}" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>`;
  const verdict = (ok) =>
    icon(ok) + (ok ? "OK" : tr("Compromis", "Compromise"));
  $("#reqs").innerHTML = checks
    .map(
      ([k, n, ok]) =>
        `<li><button type="button" data-k="${k}" style="${tone(ok)}"><b>${n}</b><i>${verdict(ok)}</i></button></li>`,
    )
    .join("");
  const X = 96,
    Y = 40,
    w = 224,
    hh = 532,
    B = Y + hh;
  const part = (k, shapes) =>
    `<g data-k="${k}" style="${tone(checks.find((c) => c[0] === k)[2])}">${shapes}</g>`;
  const both = (f) => f(X) + f(X + w);
  $("#plan").innerHTML = `
<defs><pattern id="wood" width="16" height="${hh}" patternUnits="userSpaceOnUse" x="${X}"><rect width="16" height="${hh}" fill="#b98457"/><path d="M4 0V${hh}M11 0V${hh}" stroke="#a87248" stroke-width="2"/><path d="M15.500 0V${hh}" stroke="#8f5c37" stroke-width="1"/></pattern></defs>
<path class="fr" d="M${X - 20} ${B + 7}V${Y - 20}H${X + 2 * w + 20}V${B + 7}H${X + 2 * w}V${Y}H${X}V${B + 7}z"/><path class="fr" d="M20 ${B + 7}H620v2.500H20z"/>
${both((x) => `<path class="leafp" fill-rule="evenodd" d="M${x} ${Y}h${w}v${hh}h-${w}zM${x + 74} ${Y + 78}v227h76v-227z"/>`)}
${part(
  "feu",
  both(
    (x) => `<rect class="sh" x="${x}" y="${Y}" width="${w}" height="${hh}"/>`,
  ),
)}
${part(
  "ferme",
  both((x) => {
    const r = x > X,
      a = r ? x + w - 92 : x + 14;
    return `<path class="sh" d="M${r ? a : a + 78} ${Y + 20}L${r ? a - 60 : a + 138} ${Y + 4}"/><rect class="sh metal" x="${a}" y="${Y + 10}" width="78" height="20"/>`;
  }),
)}
${part(
  "oculus",
  both(
    (x) =>
      `<rect class="sh" x="${x + 74}" y="${Y + 78}" width="76" height="227"/><path class="gl" d="M${x + 84} ${Y + 170}l40-60M${x + 84} ${Y + 200}l56-84"/>`,
  ),
)}
${part(
  "barre",
  both(
    (x) =>
      `<rect class="sh metal" x="${x + 16}" y="${Y + 326}" width="${w - 32}" height="19"/><rect class="sh" style="fill:#2a1d17" x="${x + 12}" y="${Y + 317}" width="18" height="37"/><rect class="sh" style="fill:#2a1d17" x="${x + w - 30}" y="${Y + 317}" width="18" height="37"/>`,
  ),
)}
${part("jeu", `<rect class="sh" x="${X}" y="${B}" width="${2 * w}" height="7"/><rect x="${X}" y="${B - 14}" width="${2 * w}" height="34" fill="transparent"/>`)}
<g><path class="dim" d="M${X} ${B + 46}H${X + 2 * w}M${X} ${B + 38}v16M${X + w} ${B + 38}v16M${X + 2 * w} ${B + 38}v16"/><text x="${X + w / 2}" y="${B + 74}" text-anchor="middle">89 cm</text><text x="${X + w * 1.5}" y="${B + 74}" text-anchor="middle">89 cm</text>
<path class="dim" d="M48 ${Y}V${B}M40 ${Y}h16M40 ${B}h16"/><text transform="translate(34 ${Y + hh / 2}) rotate(-90)" text-anchor="middle">211 cm</text></g>
<path class="scan" d="M${X - 40} 0H${X + 2 * w + 40}"/>`;

  const checkBox = $("#check"),
    sheet = $(".sheet"),
    wire = $("#wire"),
    pvPage = $("#pvp"),
    quote = $("#pvt");
  // Where the wire leaves the door, in the drawing's units.
  const anchors = {
    feu: [X + 2 * w, Y + 430],
    ferme: [X + 2 * w - 14, Y + 20],
    oculus: [X + w + 150, Y + 190],
    barre: [X + 2 * w - 12, Y + 335],
    jeu: [X + 2 * w, B + 3],
  };
  let picked = "",
    leaf = 0;
  const drawWire = (animate) => {
    if (!picked) return;
    const o = checkBox.getBoundingClientRect(),
      d = $("#plan").getBoundingClientRect(),
      q = $("#pvr").getBoundingClientRect(),
      u = d.width / 640,
      a = anchors[picked];
    const x1 = d.left - o.left + a[0] * u,
      y1 = d.top - o.top + a[1] * u,
      x2 = sheet.offsetLeft + $("#pv").offsetLeft - 1,
      y2 = q.top - o.top + q.height / 2,
      m = Math.max(x1 + 14, (x1 + x2) / 2 + 12);
    const p = wire.firstElementChild,
      c = wire.lastElementChild;
    p.setAttribute("d", `M${x1} ${y1}H${m}V${y2}H${x2}`);
    c.setAttribute("cx", x1);
    c.setAttribute("cy", y1);
    if (animate && !still) {
      const L = p.getTotalLength();
      p.animate(
        [
          { strokeDasharray: L, strokeDashoffset: L },
          { strokeDasharray: L, strokeDashoffset: 0 },
        ],
        { duration: 480, easing: "cubic-bezier(.4,0,.2,1)" },
      );
    }
  };
  const pick = (k) => {
    if (k === picked) return;
    picked = k;
    const [, , ok, says, ref, page] = checks.find((c) => c[0] === k),
      from = +pvPage.textContent || page,
      id = ++leaf;
    $$("#plan g[data-k],#reqs button").forEach((e) =>
      e.classList.toggle("on", e.dataset.k === k),
    );
    $$("#reqs button").forEach((e) =>
      e.setAttribute("aria-pressed", e.dataset.k === k),
    );
    checkBox.style.setProperty("--c", `var(--${ok ? "ok" : "cmp"})`);
    $("#pvr").textContent = ref;
    quote.textContent = says;
    $("#pvv").innerHTML = verdict(ok);
    pvPage.textContent = page;
    drawWire(true);
    if (still) return;
    // The pages of the PV go by until the right one, then the marker runs over the answer.
    sheet.animate(
      [
        {
          transform: `rotateX(${page > from ? -16 : 12}deg) translateY(${page > from ? 14 : -10}px)`,
          opacity: 0.35,
        },
        { transform: "none", opacity: 1 },
      ],
      { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    const t0 = performance.now();
    const roll = (t) => {
      if (id !== leaf) return;
      const n = clamp((t - t0) / 420),
        m = ease((t - t0 - 260) / 520);
      pvPage.textContent = Math.round(from + (page - from) * n);
      quote.style.setProperty("--hl", m * 100 + "%");
      if (m < 1) requestAnimationFrame(roll);
    };
    requestAnimationFrame(roll);
  };
  let touched = false;
  $$("#plan g[data-k],#reqs button").forEach((e) => {
    for (const n of ["pointerenter", "focus", "click"])
      e.addEventListener(n, () => {
        touched = true;
        pick(e.dataset.k);
      });
  });
  pick("ferme");
  const tour = () => {
    if (still) return;
    $(".scan").animate(
      [
        { transform: `translateY(${Y}px)`, opacity: 1 },
        { transform: `translateY(${B}px)`, opacity: 1, offset: 0.94 },
        { transform: `translateY(${B}px)`, opacity: 0 },
      ],
      { duration: 6500, easing: "linear" },
    );
    [
      ["oculus", 1900],
      ["barre", 3900],
      ["jeu", 6400],
      ["ferme", 8600],
    ].forEach(([k, at]) =>
      setTimeout(() => {
        if (!touched) pick(k);
      }, at),
    );
  };

  // Points of fire, shared by the glass of this door and by the wall below.
  const embers = (c, x, y, W, H, g, t, seed, force) => {
    for (let py = y + H - g / 2; py > y; py -= g)
      for (let px = x + g / 2; px < x + W; px += g) {
        const h = clamp(
          1.15 -
            ((y + H - py) / H) * 1.05 +
            0.42 *
              Math.sin(px * 0.31 + t * 4 + seed) *
              Math.sin(py * 0.17 + t * 6.5 + seed * 2),
        );
        if (h < 0.1) continue;
        c.fillStyle = h > 0.85 ? "#ffd592" : h > 0.55 ? "#ff8a35" : "#c43c14";
        c.globalAlpha = h * force;
        c.beginPath();
        c.arc(px, py, g * 0.42 * h, 0, 7);
        c.fill();
      }
    c.globalAlpha = 1;
  };
  const glass = $("#glass"),
    gx = glass.getContext("2d");
  glass.width = 600;
  glass.height = 454;
  const drawGlass = (t) => {
    gx.fillStyle = "#0b0605";
    gx.fillRect(0, 0, 600, 454);
    embers(gx, 0, 0, 152, 454, 12, t, 1, 1);
    embers(gx, 448, 0, 152, 454, 12, t, 4, 1);
  };
  drawGlass(1);

  /* ---------- 62 doors ---------- */
  const wall = $("#wall"),
    wx = wall.getContext("2d"),
    N = 62,
    doors = Array.from({ length: N }, () => ({ a: 0 }));
  let run = 1,
    pt = [-999, -999],
    cols = 1,
    dw = 0,
    dh = 0,
    gap = 0,
    wallOn = false,
    wallDpr = 1;
  const sizeWall = () => {
    const width = wall.clientWidth;
    cols = width < 480 ? 9 : width < 800 ? 13 : 21;
    gap = width < 480 ? 7 : 12;
    dw = (width - gap * (cols - 1)) / cols;
    dh = dw * 1.95;
    const rows = Math.ceil(N / cols);
    wallDpr = Math.min(2, devicePixelRatio || 1);
    wall.style.height = rows * dh + (rows - 1) * gap * 1.6 + "px";
    wall.width = width * wallDpr;
    wall.height = (rows * dh + (rows - 1) * gap * 1.6) * wallDpr;
  };
  const drawWall = (t) => {
    wx.setTransform(wallDpr, 0, 0, wallDpr, 0, 0);
    wx.clearRect(0, 0, wall.width, wall.height);
    const f = Math.max(2, dw * 0.1),
      done = run * N;
    doors.forEach((d, i) => {
      const x = (i % cols) * (dw + gap),
        y = Math.floor(i / cols) * (dh + gap * 1.6),
        ix = x + f,
        iy = y + f,
        iw = dw - 2 * f,
        ih = dh - f;
      const near = clamp(
          1 - Math.hypot(pt[0] - x - dw / 2, pt[1] - y - dh / 2) / (dw * 2.6),
        ),
        k = clamp(done - i),
        now = k > 0 && k < 1;
      d.a += ((now ? 0.8 : Math.pow(near, 1.3)) - d.a) * (still ? 1 : 0.16);
      // behind the leaf: the fire, in points
      if (d.a > 0.01) {
        embers(
          wx,
          ix,
          iy,
          iw,
          ih,
          Math.max(3, iw / 7),
          t,
          i,
          Math.min(1, d.a * 2),
        );
      }
      // the leaf, hinged on the left
      const c = 1 - 0.82 * d.a,
        e = ih * 0.07 * d.a,
        X2 = ix + iw * c;
      wx.beginPath();
      wx.moveTo(ix, iy);
      wx.lineTo(X2, iy + e);
      wx.lineTo(X2, iy + ih - e);
      wx.lineTo(ix, iy + ih);
      wx.closePath();
      wx.fillStyle = k >= 1 ? (d.a > 0.05 ? "#6b4630" : "#51331f") : "#140d0a";
      wx.fill();
      const m = iy + ih * 0.5,
        bh = Math.max(2.5, ih * 0.085);
      wx.beginPath();
      wx.moveTo(ix, m);
      wx.lineTo(X2, m + e * 0.05);
      wx.lineTo(X2, m + bh - e * 0.05);
      wx.lineTo(ix, m + bh);
      wx.closePath();
      wx.fillStyle = k >= 1 ? "#ff5a1f" : "#3a2a21";
      wx.fill();
      // the frame
      wx.fillStyle = k >= 1 ? "#f2f1ea" : now ? "#ff5a1f" : "#4a3a31";
      wx.fillRect(x, y, dw, f);
      wx.fillRect(x, y, f, dh);
      wx.fillRect(x + dw - f, y, f, dh);
    });
  };
  let runT = 0;
  const replay = () => {
    if (still) return;
    run = 0;
    runT = performance.now();
  };
  $("#again").addEventListener("click", replay);
  const tickWall = (ms) => {
    if (run < 1) {
      run = clamp((ms - runT) / 7000);
      $("#min").textContent = Math.round(run * 11);
      $("#cnt").textContent = Math.round(run * N);
    }
    drawWall(ms / 1000);
  };
  wall.addEventListener("pointermove", (e) => {
    const r = wall.getBoundingClientRect();
    pt = [e.clientX - r.left, e.clientY - r.top];
  });
  wall.addEventListener("pointerleave", () => {
    pt = [-999, -999];
  });

  /* ---------- the layers ---------- */
  const stack = $(".stack"),
    planes = $$(".stack i"),
    rows = $$("#lay li"),
    scene = $("#scene");
  const lay = (i) => {
    stack.classList.toggle("has", i >= 0);
    planes.forEach((p, n) => p.classList.toggle("on", n === i));
    rows.forEach((r, n) => r.classList.toggle("on", n === i));
  };
  rows.forEach((r, i) => {
    for (const n of ["pointerenter", "focus", "click"])
      r.addEventListener(n, () => lay(i));
    r.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") lay(-1);
    });
    r.addEventListener("blur", () => lay(-1));
  });
  let ry = -46,
    rx = 6,
    ryT = -46,
    rxT = 6;
  const tickScene = () => {
    const r = scene.getBoundingClientRect(),
      k = still ? 1 : ease(1.25 - (r.top + r.height * 0.35) / innerHeight);
    ry += (ryT - ry) * 0.07;
    rx += (rxT - rx) * 0.07;
    stack.style.setProperty("--ry", ry.toFixed(2) + "deg");
    stack.style.setProperty("--rx", rx.toFixed(2) + "deg");
    stack.style.setProperty(
      "--s",
      (k * (innerWidth < 600 ? 0.62 : 1)).toFixed(3),
    );
  };

  /* ---------- bands of points between the black and the pale rooms: one burns into the other ---------- */
  const G = 14,
    bands = $$(".half").map((c) => ({ c, x: c.getContext("2d") }));
  let pointer = [-999, -999];
  const sizeBands = () => {
    const d = Math.min(1.5, devicePixelRatio || 1);
    for (const b of bands) {
      b.W = b.c.clientWidth;
      b.H = b.c.clientHeight;
      b.c.width = b.W * d;
      b.c.height = b.H * d;
      b.x.setTransform(d, 0, 0, d, 0, 0);
      drawBand(b, 0);
    }
  };
  const drawBand = ({ c, x, W, H }, t) => {
    const n = Math.ceil(H / G),
      top = c.getBoundingClientRect().top,
      small = new Path2D(),
      big = new Path2D();
    x.fillStyle = c.dataset.from;
    x.fillRect(0, 0, W, H);
    for (let j = 0; j < n; j++)
      for (let i = -1; i < W / G + 1; i++) {
        const px = (i + (j % 2) / 2) * G,
          py = ((j + 0.5) * H) / n,
          k0 = (j + 0.5) / n;
        const wave =
          Math.sin(px * 0.011 + t * 0.7) * 0.5 +
          Math.sin(px * 0.027 - t * 1.1 + 2) * 0.3 +
          Math.sin(px * 0.061 + t * 1.9) * 0.2;
        const near = Math.exp(
          -((px - pointer[0]) ** 2 + (py + top - pointer[1]) ** 2) / 9000,
        );
        const k = clamp(
            k0 + wave * 0.8 * k0 * (1 - k0) * 1.3 + near * 0.3 * (1 - k0),
          ),
          r = Math.pow(k, 1.25) * G * 0.78;
        if (r < 0.4) continue;
        const p = r < 3.1 ? small : big;
        p.moveTo(px + r, py);
        p.arc(px, py, r, 0, 7);
      }
    x.fillStyle = "#ff5a1f";
    x.fill(small);
    x.fillStyle = c.dataset.to;
    x.fill(big);
  };

  /* ---------- contact, legal ---------- */
  $$(".copy").forEach((b) =>
    b.addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText("ibishev@artemis-tech.be");
        b.textContent = tr("Adresse copiée", "Address copied");
      } catch {
        const s = getSelection(),
          r = document.createRange();
        r.selectNodeContents(b.parentNode.querySelector(".plaque span"));
        s.removeAllRanges();
        s.addRange(r);
        b.textContent = tr("Adresse sélectionnée", "Address selected");
      }
      setTimeout(() => {
        b.textContent = tr("Copier l'adresse", "Copy the address");
      }, 2400);
    }),
  );
  $("#legalb").addEventListener("click", () => $("#legal").showModal());

  /* ---------- the pointer ---------- */
  let lastP = null;
  addEventListener(
    "pointermove",
    (e) => {
      const x = e.clientX,
        y = e.clientY;
      if (lastP) fire?.pointer(x, y, x - lastP[0], y - lastP[1], true);
      lastP = pointer = [x, y];
      if (e.pointerType === "mouse")
        for (const s of pales) {
          const r = s.getBoundingClientRect();
          if (r.top < innerHeight && r.bottom > 0) {
            s.style.setProperty("--mx", x + "px");
            s.style.setProperty("--my", y - r.top + "px");
          }
        }
      for (const p of plaques) {
        const r = p.getBoundingClientRect();
        if (r.width && r.top < innerHeight) {
          p.style.setProperty("--px", x - r.left + "px");
          p.style.setProperty("--py", y - r.top + "px");
        }
      }
      ryT = -46 + (x / innerWidth - 0.5) * 34;
      rxT = 6 - (y / innerHeight - 0.5) * 18;
    },
    { passive: true },
  );
  addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") {
      lastP = null;
      pointer = [-999, -999];
      fire?.leave();
    }
  });
  document.documentElement.addEventListener("pointerleave", () => {
    lastP = null;
    pointer = [-999, -999];
    fire?.leave();
  });

  /* ---------- one loop for everything, and only for what is on screen ---------- */
  const plaques = $$(".plaque"),
    pales = $$(".dots"),
    head = $(".top"),
    toned = $$("main section,footer"),
    links = $$(".top nav a"),
    dark = $$(".dark");
  const see = (el) => {
    const r = el.getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  };
  const header = () => {
    const y = 38,
      s =
        toned.find((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= y && r.bottom > y;
        }) ?? null;
    if (!s) return;
    head.dataset.tone = s.dataset.tone;
    const mid =
        toned.find(
          (el) => el.getBoundingClientRect().bottom > innerHeight * 0.4,
        ) ?? s,
      id = mid.id;
    links.forEach((a) =>
      a.classList.toggle("on", a.getAttribute("href") === "#" + id),
    );
  };
  const aim = () => {
    fire?.obstacle(null);
    if (fire)
      Object.assign(fire.goal, { src: 0, edge: 0, dim: 0.62, cold: 0.6 });
  };
  const ground = $("#embers"),
    floor = Embers(ground);
  const drawEmbers = (ms) => {
    if (see(ground)) floor.frame(ms, pointer[0] < -900 ? null : pointer);
  };
  const layout = () => {
    fire?.resize();
    sizeWall();
    sizeBands();
    drawWire();
    drawWall(0);
    floor.resize();
  };
  let before = 0,
    wasLit = true;
  const loop = (ms) => {
    const dt = Math.min(0.1, (ms - before) / 1000 || 0.016);
    before = ms;
    header();
    filmWatch();
    drawEmbers(ms);
    const lit = dark.some((el) => el.offsetHeight && see(el));
    if (fire && lit) {
      aim();
      if (!wasLit && !fire.goal.src) {
        fire.snap();
        fire.clear();
      }
      fire.frame(dt);
    }
    wasLit = lit;
    if (see(wall)) {
      if (!wallOn && wall.getBoundingClientRect().top < innerHeight * 0.7) {
        wallOn = true;
        replay();
      }
      tickWall(ms);
    }
    if (see(scene)) tickScene();
    if (see(glass)) drawGlass(ms / 1000);
    for (const b of bands) if (see(b.c)) drawBand(b, ms / 1000);
    requestAnimationFrame(loop);
  };
  let wide = 0;
  addEventListener("resize", () => {
    if (innerWidth === wide && matchMedia("(pointer:coarse)").matches) {
      fire?.resize();
      return;
    }
    wide = innerWidth;
    layout();
  });
  new IntersectionObserver(
    (e, o) => {
      if (e[0].isIntersecting) {
        o.disconnect();
        tour();
      }
    },
    { threshold: 0.55 },
  ).observe($("#plan"));
  layout();
  aim();
  fire?.snap();
  fire?.warm(4);
  fire?.draw();
  document.fonts?.ready.then(() => {
    drawWire();
  });
  new IntersectionObserver(
    (e, o) => {
      if (e[0].isIntersecting) {
        o.disconnect();
        $("#start").classList.add("in");
      }
    },
    { threshold: 0.45 },
  ).observe($("#start"));
  if (still) {
    const redraw = () => {
      header();
      aim();
      fire?.snap();
      fire?.warm(1);
      fire?.draw();
      tickScene();
      drawEmbers(0);
    };
    addEventListener("scroll", redraw, { passive: true });
    redraw();
  } else requestAnimationFrame(loop);
}
