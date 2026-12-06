import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

const $ = <T extends Element = HTMLElement>(s: string) =>
  document.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string) => [
  ...document.querySelectorAll<T>(s),
];

// Viewpoint switch and copy button work whatever the animations do.
const segs = $$<HTMLButtonElement>(".seg button");
segs.forEach((b) =>
  b.addEventListener("click", () => {
    segs.forEach((x) => {
      const on = x === b;
      x.setAttribute("aria-pressed", String(on));
      const panel = document.getElementById(`p-${x.dataset.p}`);
      if (panel) panel.hidden = !on;
    });
  }),
);

const copy = $<HTMLButtonElement>("#copy");
copy?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("ibishev@artemis-tech.be");
    copy.textContent = copy.dataset.copied ?? "";
  } catch {
    const mail = $("#mail");
    if (!mail) return;
    const range = document.createRange();
    range.selectNodeContents(mail);
    const selection = getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    copy.textContent = copy.dataset.selected ?? "";
  }
});

// Steps: on wide screens the pinned photo follows the step being read.
const story = $("#story");
const stepEls = $$("#steps li");
const photos = $$("#frame img");
const count = $("#count");
const wide = matchMedia("(min-width: 901px)");
let current = 0;

function show(i: number, animate: boolean) {
  if (i === current && animate) return;
  const previous = photos[current];
  current = i;
  photos.forEach((p, k) => p.classList.toggle("on", k === i));
  stepEls.forEach((s, k) => s.classList.toggle("dim", k !== i));
  if (count?.firstChild) count.firstChild.nodeValue = String(i + 1);
  if (!animate) return;
  gsap.set(previous, { zIndex: 0 });
  gsap.set(photos[i], { zIndex: 1 });
  gsap.fromTo(
    photos[i],
    { clipPath: "inset(100% 0% 0% 0%)", scale: 1.08, opacity: 1 },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      scale: 1,
      duration: 0.8,
      ease: "power3.out",
      overwrite: true,
    },
  );
}

function layout() {
  story?.classList.toggle("has-stage", wide.matches);
  stepEls.forEach((s) => s.classList.remove("dim"));
  if (wide.matches) show(current, false);
}
layout();
wide.addEventListener("change", () => {
  layout();
  ScrollTrigger.refresh();
});

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  // Opening: the title rises line by line, the door is drawn, then checked.
  const title = SplitText.create("#h1", { type: "lines", mask: "lines" });
  const marks = $$(".mark");
  const verdicts = $$("#reqs .v");
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro
    .from(title.lines, { yPercent: 110, duration: 1, stagger: 0.09 })
    .from(
      "#heroSide > *",
      { y: 18, opacity: 0, duration: 0.7, stagger: 0.1 },
      "-=.6",
    )
    .from(".bench", { y: 40, opacity: 0, duration: 0.9 }, "-=.5")
    .from(
      ".ln",
      { drawSVG: 0, duration: 1.1, stagger: 0.03, ease: "power2.inOut" },
      "-=.4",
    )
    .from("#frame", { opacity: 0, duration: 0.6 }, "<.3")
    .from(
      "#leafReveal",
      { attr: { y: 470, height: 0 }, duration: 1, ease: "power2.inOut" },
      "<.1",
    )
    .from(
      "#reqs li",
      { x: -12, opacity: 0, duration: 0.5, stagger: 0.07 },
      "<",
    );

  const check = gsap.timeline({ paused: true });
  marks.forEach((m, i) => {
    check
      .from(
        m,
        { drawSVG: 0, duration: i === 2 ? 0.7 : 0.4, ease: "power1.inOut" },
        i * 0.55,
      )
      .from(verdicts[i], { opacity: 0, x: -8, duration: 0.35 }, i * 0.55 + 0.1);
  });
  check.from(
    "#stamp",
    {
      opacity: 0,
      scale: 1.5,
      rotation: -10,
      duration: 0.45,
      ease: "back.out(2.2)",
    },
    "+=.15",
  );
  intro.add(() => {
    check.play(0);
  }, "-=.2");
  $("#replay")?.addEventListener("click", () => check.play(0));

  // Principles: each title is struck through as it scrolls into view.
  $$(".strike").forEach((p) =>
    gsap.from(p, {
      drawSVG: 0,
      ease: "none",
      scrollTrigger: {
        trigger: p.closest("li"),
        start: "top 82%",
        end: "top 50%",
        scrub: 0.6,
      },
    }),
  );

  stepEls.forEach((el, i) =>
    ScrollTrigger.create({
      trigger: el,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: (self) => {
        if (self.isActive && wide.matches) show(i, true);
      },
    }),
  );
  gsap.fromTo(
    "#rail",
    { "--p": 0 },
    {
      "--p": 1,
      ease: "none",
      scrollTrigger: {
        trigger: "#steps",
        start: "top 55%",
        end: "bottom 55%",
        scrub: true,
      },
    },
  );

  // Time saved: the bars grow, the minutes count up.
  gsap.from(".fill", {
    scaleX: 0,
    duration: 1.4,
    ease: "power2.out",
    stagger: 0.25,
    scrollTrigger: { trigger: "#time", start: "top 70%" },
  });
  const minutes = { v: 0 };
  const mins = $("#mins");
  gsap.to(minutes, {
    v: 11,
    duration: 1.2,
    ease: "power2.out",
    onUpdate: () => {
      if (mins) mins.textContent = String(Math.round(minutes.v));
    },
    scrollTrigger: { trigger: "#time", start: "top 70%" },
  });

  // The film frame opens up as it arrives.
  gsap.from("#filmBox", {
    scale: 0.9,
    borderRadius: 24,
    ease: "none",
    scrollTrigger: {
      trigger: "#filmBox",
      start: "top 95%",
      end: "top 35%",
      scrub: 0.5,
    },
  });

  const contactTitle = SplitText.create(".contact h2", {
    type: "lines",
    mask: "lines",
  });
  gsap.from(contactTitle.lines, {
    yPercent: 110,
    duration: 0.9,
    stagger: 0.08,
    ease: "power3.out",
    scrollTrigger: { trigger: ".contact", start: "top 70%" },
  });
}
