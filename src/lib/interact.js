import { animate, createAnimatable, spring } from "animejs";

const $ = (selector, root = document) => [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
const fine = () => matchMedia("(pointer: fine)").matches;
const bouncy = spring({ bounce: 0.55, duration: 700 });
const soft = spring({ bounce: 0.3, duration: 500 });

function listen(el, map, cleanups) {
  Object.entries(map).forEach(([type, fn]) => el.addEventListener(type, fn));
  cleanups.push(() => Object.entries(map).forEach(([type, fn]) => el.removeEventListener(type, fn)));
}

export function tiltCard(card, cleanups) {
  const maxX = Number(card.dataset.tiltX || 9);
  const maxY = Number(card.dataset.tiltY || 12);
  const canDrag = card.hasAttribute("data-rubber");
  const follow = createAnimatable(card, { rotateX: 350, rotateY: 350, ease: "out(3)" });
  let rect = null;
  let drag = null;
  let moved = false;
  let flatten = 0;
  const go3d = () => {
    clearTimeout(flatten);
    card.classList.add("is-3d");
  };
  // The hover look (raised layers, zoomed shot, glare) follows this class, not CSS :hover. Chrome keeps
  // :hover on whatever was under the pointer for as long as the page scrolls, and a raised, zoomed shot
  // moving under a rounded clip shows hairlines and slivers of the image at the frame edge.
  const hover = (on) => card.classList.toggle("is-hover", on);
  const hovered = () => card.classList.contains("is-hover");

  const point = (e) => {
    rect ??= card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    card.style.setProperty("--mx", `${nx * 100}%`);
    card.style.setProperty("--my", `${ny * 100}%`);
    return { nx, ny };
  };

  cleanups.push(() => clearTimeout(flatten));
  const scrolling = () => document.documentElement.classList.contains("is-scrolling");

  const settle = (force = false) => {
    rect = null;
    clearTimeout(flatten);
    // Drop back to a flat card once the tilt and depth transitions have eased out.
    flatten = setTimeout(() => {
      if (force || !hovered()) card.classList.remove("is-3d");
    }, 900);
    card.classList.remove("is-pressed");
    animate(card, {
      rotateX: 0,
      rotateY: 0,
      x: 0,
      y: 0,
      rotateZ: 0,
      scale: 1,
      ease: bouncy,
      onComplete: () => {
        if (!hovered()) card.style.transform = "";
      },
    });
  };

  // The page started scrolling: drop the hover look and go flat at once, so nothing 3D moves with the scroll.
  const rest = () => {
    if (drag) return;
    hover(false);
    if (card.classList.contains("is-3d")) {
      settle(true);
      card.classList.remove("is-3d");
    }
  };
  addEventListener("tilt:rest", rest);
  cleanups.push(() => removeEventListener("tilt:rest", rest));

  listen(
    card,
    {
      pointerenter: (e) => {
        if (scrolling() && e.pointerType === "mouse") return;
        go3d();
        rect = card.getBoundingClientRect();
        if (e.pointerType === "mouse") {
          hover(true);
          animate(card, { scale: 1.02, ease: soft });
        }
      },
      pointermove: (e) => {
        if (e.pointerType !== "mouse" && !drag) return;
        if (!drag && scrolling()) return;
        if (!card.classList.contains("is-3d")) {
          go3d();
          if (e.pointerType === "mouse") animate(card, { scale: 1.02, ease: soft });
        }
        if (e.pointerType === "mouse") hover(true);
        const { nx, ny } = point(e);
        if (drag) {
          const dx = e.clientX - drag.x;
          const dy = e.clientY - drag.y;
          if (Math.hypot(dx, dy) > 6) moved = true;
          animate(card, { x: dx * 0.22, y: dy * 0.22, rotateZ: dx * 0.025, duration: 120, ease: "out(2)" });
        }
        follow.rotateY((nx - 0.5) * maxY * 2);
        follow.rotateX((0.5 - ny) * maxX * 2);
      },
      pointerdown: (e) => {
        go3d();
        point(e);
        moved = false;
        card.classList.add("is-pressed");
        animate(card, { scale: 0.97, duration: 160, ease: "out(3)" });
        if (canDrag && e.pointerType === "mouse" && e.button === 0) {
          drag = { x: e.clientX, y: e.clientY };
          card.setPointerCapture(e.pointerId);
        }
        if (e.pointerType !== "mouse") {
          const { nx, ny } = point(e);
          follow.rotateY((nx - 0.5) * maxY);
          follow.rotateX((0.5 - ny) * maxX);
        }
      },
      pointerup: (e) => {
        drag = null;
        if (e.pointerType === "mouse") animate(card, { x: 0, y: 0, rotateZ: 0, scale: 1.02, ease: bouncy });
        else settle();
      },
      pointercancel: () => {
        drag = null;
        settle();
      },
      pointerleave: () => {
        hover(false);
        if (!drag) settle();
      },
      lostpointercapture: () => {
        if (!drag) return;
        drag = null;
        settle();
      },
      click: (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      },
    },
    cleanups,
  );
}

export function magnetic(el, cleanups) {
  if (!fine()) return;
  const strength = Number(el.dataset.magnetic || 0.35);
  const follow = createAnimatable(el, { x: 400, y: 400, ease: "out(3)" });
  listen(
    el,
    {
      pointermove: (e) => {
        const r = el.getBoundingClientRect();
        follow.x((e.clientX - (r.left + r.width / 2)) * strength);
        follow.y((e.clientY - (r.top + r.height / 2)) * strength);
      },
      pointerleave: () => animate(el, { x: 0, y: 0, ease: bouncy }),
      pointerdown: () => animate(el, { scale: 0.94, duration: 120, ease: "out(3)" }),
      pointerup: () => animate(el, { scale: 1, ease: bouncy }),
    },
    cleanups,
  );
}

export function wobble(el, cleanups) {
  let busy = false;
  const run = () => {
    if (busy) return;
    busy = true;
    animate(el, {
      rotate: [0, -7, 5, -3, 0],
      y: [0, -6, 0],
      duration: 650,
      ease: "out(2)",
      onComplete: () => (busy = false),
    });
  };
  listen(el, { pointerenter: run, pointerdown: run }, cleanups);
}

export function skillRow(row, cleanups) {
  const fill = row.querySelector(".bar-fill");
  const value = row.querySelector("[data-count]");
  const run = () => {
    if (fill) animate(fill, { scaleX: [0.55, 1], ease: bouncy });
    if (value) animate(value, { scale: [1.35, 1], ease: bouncy });
  };
  listen(row, { pointerenter: run, pointerdown: run }, cleanups);
}

// While the page scrolls under a resting mouse, cards slide beneath the cursor and would tilt and
// zoom on their own. Hover effects stay off until the scrolling stops.
let scrollGuard = false;
function guardHoverWhileScrolling() {
  if (scrollGuard || !matchMedia("(hover: hover)").matches) return;
  scrollGuard = true;
  const html = document.documentElement;
  let idle = 0;
  addEventListener(
    "scroll",
    () => {
      if (!idle) {
        html.classList.add("is-scrolling");
        dispatchEvent(new Event("tilt:rest"));
      }
      clearTimeout(idle);
      idle = setTimeout(() => {
        idle = 0;
        html.classList.remove("is-scrolling");
      }, 250);
    },
    { passive: true },
  );
}

export function interactions(cleanups, root = document) {
  guardHoverWhileScrolling();
  return [
    ...$("[data-tilt]", root).map((el) => () => tiltCard(el, cleanups)),
    ...$("[data-magnetic]", root).map((el) => () => magnetic(el, cleanups)),
    ...$("[data-wobble]", root).map((el) => () => wobble(el, cleanups)),
    ...$("[data-skill-row]", root).map((el) => () => skillRow(el, cleanups)),
  ];
}
