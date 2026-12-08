import { animate, createAnimatable, createScope, onScroll, scrambleText, splitText, stagger, utils } from "animejs";

const $ = (selector, root = document) => [...root.querySelectorAll(selector)];
const queue = [];
const each = (selector, fn) => $(selector).forEach((el) => queue.push(() => fn(el)));

function heroIntro() {
  animate(".hero-chip", {
    opacity: [0, 1],
    scale: [0.4, 1],
    y: [30, 0],
    delay: stagger(110, { start: 300, from: "center" }),
    duration: 1100,
    ease: "outElastic(1, .65)",
  });
  animate(".hero-underline", { scaleX: [0, 1], duration: 1200, delay: 350, ease: "inOutExpo" });
  animate(".hero-card", { rotate: [-9, 0], y: [-40, 0], duration: 1600, ease: "outElastic(1, .45)" });
}

function heroParallax() {
  each("[data-depth]", (el) => {
    animate(el, {
      y: Number(el.dataset.depth) * 320,
      ease: "linear",
      autoplay: onScroll({ target: "#home", enter: "top top", leave: "top bottom", sync: true }),
    });
  });

  const fade = $(".hero-fade");
  if (fade.length) {
    animate(fade, {
      opacity: [1, 0.15],
      y: [0, -60],
      ease: "linear",
      autoplay: onScroll({ target: "#home", enter: "top top", leave: "top bottom", sync: true }),
    });
  }
}

function mouseParallax(cleanups) {
  if (!matchMedia("(pointer: fine)").matches) return;
  const hero = document.getElementById("home");
  if (!hero) return;
  const layers = $("[data-mouse]", hero).map((el) => ({
    depth: Number(el.dataset.mouse),
    anim: createAnimatable(el, { x: 1200, y: 1200, ease: "out(4)" }),
  }));
  const move = (e) => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    layers.forEach(({ depth, anim }) => {
      anim.x(nx * depth * 70);
      anim.y(ny * depth * 70);
    });
  };
  const leave = () => layers.forEach(({ anim }) => { anim.x(0); anim.y(0); });
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", leave);
  cleanups.push(() => {
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", leave);
  });
}

function progressBar() {
  const bar = document.querySelector(".scroll-progress");
  if (!bar) return;
  animate(bar, {
    scaleX: [0, 1],
    ease: "linear",
    autoplay: onScroll({ target: document.body, enter: "top top", leave: "bottom bottom", sync: true }),
  });
}

function reveals() {
  each("[data-reveal]", (el) => {
    animate(el, {
      opacity: [0, 1],
      y: [56, 0],
      duration: 1100,
      ease: "outExpo",
      autoplay: onScroll({ target: el, enter: "bottom-=60 top", repeat: false }),
    });
  });

  each("[data-stagger]", (group) => {
    animate(group.children, {
      opacity: [0, 1],
      y: [48, 0],
      scale: [0.96, 1],
      delay: stagger(Number(group.dataset.stagger) || 90),
      duration: 1000,
      ease: "outExpo",
      autoplay: onScroll({ target: group, enter: "bottom-=60 top", repeat: false }),
    });
  });

  each("[data-scramble]", (el) => {
    animate(el, {
      innerHTML: scrambleText({ chars: "01<>/{}#$_" }),
      duration: 1000,
      autoplay: onScroll({ target: el, enter: "bottom-=40 top", repeat: false }),
    });
  });
}

function words() {
  each("[data-words]", (el) => {
    const split = splitText(el, { words: true });
    animate(split.words, {
      color: ["#a1a1aa", "#fafafa"],
      delay: stagger(30),
      ease: "linear",
      autoplay: onScroll({ target: el, enter: "bottom-=10% top", leave: "center+=10% top", sync: 0.4 }),
    });
  });
}

function sideScroll() {
  each("[data-slide]", (el) => {
    const dir = Number(el.dataset.slide) || -1;
    animate(el, {
      x: [`${-dir * 12}%`, `${dir * 18}%`],
      ease: "linear",
      autoplay: onScroll({ target: el, sync: true }),
    });
  });
}

function timeline() {
  each(".draw-line", (line) => {
    animate(line, {
      scaleY: [0, 1],
      ease: "linear",
      autoplay: onScroll({ target: line.parentElement, enter: "bottom-=15% top", leave: "center top", sync: 0.5 }),
    });
  });
}

function skills() {
  each("[data-skill-card]", (card) => {
    const fills = $(".bar-fill", card);
    const counters = $("[data-count]", card);
    counters.forEach((c) => (c.textContent = "0%"));
    const trigger = onScroll({ target: card, enter: "bottom-=80 top", repeat: false });
    animate(fills, { scaleX: [0, 1], delay: stagger(110), duration: 1400, ease: "outExpo", autoplay: trigger });
    counters.forEach((c, i) => {
      const value = { n: 0 };
      animate(value, {
        n: Number(c.dataset.count),
        modifier: utils.round(0),
        delay: i * 110,
        duration: 1400,
        ease: "outExpo",
        onUpdate: () => (c.textContent = `${value.n}%`),
        autoplay: onScroll({ target: card, enter: "bottom-=80 top", repeat: false }),
      });
    });
  });
}

function projects(cleanups) {
  each(".shot-parallax", (img) => {
    animate(img, {
      y: ["-7%", "7%"],
      ease: "linear",
      autoplay: onScroll({ target: img.parentElement, sync: true }),
    });
  });

  if (!matchMedia("(pointer: fine)").matches) return;
  each("[data-tilt]", (card) => {
    const tilt = createAnimatable(card, { rotateX: 500, rotateY: 500, ease: "out(3)" });
    const move = (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      tilt.rotateY((nx - 0.5) * 10);
      tilt.rotateX((0.5 - ny) * 8);
      card.style.setProperty("--mx", `${nx * 100}%`);
      card.style.setProperty("--my", `${ny * 100}%`);
    };
    const leave = () => {
      tilt.rotateX(0);
      tilt.rotateY(0);
    };
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
    });
  });
}

const nextTask = () =>
  new Promise((resolve) => {
    if (globalThis.scheduler?.yield) globalThis.scheduler.yield().then(resolve);
    else setTimeout(resolve, 0);
  });

const whenIdle = () =>
  new Promise((resolve) => {
    const go = () => ("requestIdleCallback" in window ? requestIdleCallback(resolve, { timeout: 1200 }) : setTimeout(resolve, 200));
    if (document.readyState === "complete") go();
    else addEventListener("load", go, { once: true });
  });

export function initMotion() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const cleanups = [];
  const scopes = [];
  let stopped = false;
  const steps = [heroIntro, heroParallax, mouseParallax, progressBar, reveals, words, sideScroll, timeline, skills, projects];

  queue.length = 0;
  steps.forEach((step) => queue.push(() => step(cleanups)));

  (async () => {
    await whenIdle();
    while (queue.length && !stopped) {
      const start = performance.now();
      scopes.push(
        createScope({ root: document.body }).add(() => {
          while (queue.length && performance.now() - start < 12) queue.shift()();
        }),
      );
      await nextTask();
    }
  })();

  return () => {
    stopped = true;
    queue.length = 0;
    cleanups.forEach((fn) => fn());
    scopes.forEach((scope) => scope.revert());
  };
}

export function animateModal(panel, backdrop) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  animate(backdrop, { opacity: [0, 1], duration: 300, ease: "outQuad" });
  animate(panel, { opacity: [0, 1], y: [60, 0], scale: [0.94, 1], duration: 700, ease: "outExpo" });
  animate(panel.querySelectorAll("[data-modal-item]"), {
    opacity: [0, 1],
    y: [24, 0],
    delay: stagger(45, { start: 120 }),
    duration: 700,
    ease: "outExpo",
  });
}
