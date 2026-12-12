import { animate, createAnimatable, createScope, onScroll, splitText, stagger, utils } from "animejs";
import { interactions } from "./interact";
import { onReady } from "./ready";

let scope = document;
const $ = (selector, root = scope) => [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
const queue = [];
const each = (selector, fn) => $(selector).forEach((el) => queue.push(() => fn(el)));

function heroParallax() {
  each("[data-depth]", (el) => {
    animate(el, {
      y: Number(el.dataset.depth) * 320,
      ease: "linear",
      autoplay: onScroll({ target: "#home", enter: "top top", leave: "top bottom", sync: true }),
    });
  });

  each("[data-hero-fold]", (el) => {
    animate(el, {
      rotateX: [0, 38],
      y: [0, 60],
      z: [0, -160],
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

function heroTilt(cleanups) {
  const hero = document.getElementById("home");
  const tilt = hero?.querySelector("[data-hero-tilt]");
  if (!tilt) return;
  if (!matchMedia("(pointer: fine)").matches) {
    const sway = animate(tilt, {
      rotateY: [-9, 9],
      rotateX: [4, -3],
      duration: 5200,
      ease: "inOutSine",
      alternate: true,
      loop: true,
    });
    cleanups.push(() => sway.pause());
    return;
  }
  const anim = createAnimatable(tilt, { rotateX: 900, rotateY: 900, ease: "out(3)" });
  const move = (e) => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    anim.rotateY(nx * 22);
    anim.rotateX(-ny * 14);
  };
  const leave = () => {
    anim.rotateX(0);
    anim.rotateY(0);
  };
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", leave);
  cleanups.push(() => {
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", leave);
  });
}

function marqueeSpeed(cleanups) {
  const bands = $("[data-band]").map((band) => ({
    band,
    anim: band.querySelector(".marquee-track")?.getAnimations()[0],
  })).filter((b) => b.anim);
  if (!bands.length) return;
  let lastY = scrollY;
  let lastT = performance.now();
  let boost = 0;
  let dir = 1;
  let rate = 1;
  let slow = 1;
  let raf = 0;
  const tick = () => {
    boost *= 0.92;
    const target = dir * (1 + boost) * slow;
    rate += (target - rate) * 0.12;
    bands.forEach(({ anim }) => {
      anim.playbackRate = rate;
    });
    if (boost > 0.02 || Math.abs(rate - dir * slow) > 0.01) raf = requestAnimationFrame(tick);
    else raf = 0;
  };
  const onScroll = () => {
    const now = performance.now();
    const dy = scrollY - lastY;
    const dt = Math.max(16, now - lastT);
    lastY = scrollY;
    lastT = now;
    if (dy) dir = dy > 0 ? 1 : -1;
    boost = Math.min(6, Math.max(boost, (Math.abs(dy) / dt) * 2.2));
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const hover = (v) => (e) => {
    if (e.pointerType !== "mouse") return;
    slow = v;
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const enter = hover(0.18);
  const leave = hover(1);
  bands.forEach(({ band }) => {
    band.addEventListener("pointerenter", enter);
    band.addEventListener("pointerleave", leave);
  });
  addEventListener("scroll", onScroll, { passive: true });
  cleanups.push(() => {
    bands.forEach(({ band }) => {
      band.removeEventListener("pointerenter", enter);
      band.removeEventListener("pointerleave", leave);
    });
    removeEventListener("scroll", onScroll);
    cancelAnimationFrame(raf);
  });
}

function depthScroll() {
  each("[data-speed]", (el) => {
    const d = Number(el.dataset.speed) * 120;
    animate(el, { y: [d, -d], ease: "linear", autoplay: onScroll({ target: el, sync: true }) });
  });
  each("[data-sway]", (el) => {
    animate(el, { rotate: [-6, 3], y: [70, -50], ease: "linear", autoplay: onScroll({ target: el, sync: true }) });
  });
}

function tiltIn() {
  each("[data-tilt-in]", (el) => {
    animate(el, {
      rotateX: [32, 0],
      scale: [0.9, 1],
      ease: "outQuad",
      autoplay: onScroll({ target: el, enter: "bottom top", leave: "center+=10% center", sync: 0.6 }),
    });
  });
  each("[data-footer-rise]", (el) => {
    animate(el, {
      rotateX: [-55, 0],
      y: [90, 0],
      opacity: [0.2, 1],
      ease: "outQuad",
      autoplay: onScroll({ target: el, enter: "bottom top", leave: "bottom bottom", sync: 0.5 }),
    });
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

  each("[data-draw]", (el) => {
    animate(el.querySelectorAll(".hand-path"), {
      strokeDashoffset: [1, 0],
      duration: 900,
      delay: 250,
      ease: "inOutSine",
      autoplay: onScroll({ target: el, enter: "bottom-=40 top", repeat: false }),
    });
  });
}

function words() {
  each("[data-words]", (el) => {
    const split = splitText(el, { words: true });
    animate(split.words, {
      color: ["#5c5650", "#f4efe6"],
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

  if (matchMedia("(min-width: 1024px)").matches) {
    const items = $("[data-stack-item]");
    items.slice(0, -1).forEach((item, i) => {
      queue.push(() => {
        const next = items[i + 1];
        const trigger = () => onScroll({ target: next, enter: "bottom top", leave: "top+=120 top", sync: true });
        animate(item.querySelector("[data-stack]"), { scale: [1, 0.9], y: [0, -24], ease: "linear", autoplay: trigger() });
        animate(item.querySelector(".stack-dim"), { opacity: [0, 0.65], ease: "linear", autoplay: trigger() });
        // The note sits above the card edge, outside the dimmer: fade it before the next card slides over it.
        const note = item.querySelector("[data-note]");
        if (note) animate(note, { opacity: [1, 0, 0, 0], ease: "linear", autoplay: trigger() });
      });
    });
  }

  interactions(cleanups, scope).forEach((job) => queue.push(job));
}

const nextTask = () =>
  new Promise((resolve) => {
    if (globalThis.scheduler?.yield) globalThis.scheduler.yield().then(resolve);
    else setTimeout(resolve, 0);
  });

const ENGAGE = ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "keydown"];

const whenEngaged = () =>
  new Promise((resolve) => {
    const go = () => {
      ENGAGE.forEach((type) => removeEventListener(type, go));
      resolve();
    };
    if (scrollY > 0) return go();
    ENGAGE.forEach((type) => addEventListener(type, go, { passive: true, once: true }));
    const io = new IntersectionObserver((entries) => {
      io.disconnect();
      if (entries.some((e) => e.isIntersecting)) go();
    });
    $("[data-reveal], [data-stagger]").forEach((el) => io.observe(el));
  });

export function initMotion() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const cleanups = [];
  const scopes = [];
  let stopped = false;
  const global = [heroParallax, heroTilt, marqueeSpeed, progressBar];
  const local = [depthScroll, tiltIn, reveals, words, sideScroll, timeline, skills, projects];
  const done = new Set();
  let pump = null;

  const within = (root) => () => {
    if (!root || done.has(root)) return;
    done.add(root);
    local.forEach((step) =>
      queue.push(() => {
        scope = root;
        try {
          step(cleanups);
        } finally {
          scope = document;
        }
      }),
    );
  };

  queue.length = 0;
  global.forEach((step) => queue.push(() => step(cleanups)));
  ["header", "#home"].forEach((sel) => queue.push(within(document.querySelector(sel))));
  const unsubscribe = onReady((sel) => {
    queue.push(within(document.querySelector(sel)));
    pump?.();
  });
  cleanups.push(unsubscribe);

  let running = false;
  pump = async () => {
    if (running || stopped) return;
    running = true;
    while (queue.length && !stopped) {
      const start = performance.now();
      scopes.push(
        createScope({ root: document.body }).add(() => {
          while (queue.length && performance.now() - start < 12) queue.shift()();
        }),
      );
      await nextTask();
    }
    running = false;
  };

  whenEngaged().then(pump);

  return () => {
    stopped = true;
    queue.length = 0;
    cleanups.forEach((fn) => fn());
    scopes.forEach((scope) => scope.revert());
  };
}
