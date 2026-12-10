const STOP = ["wheel", "touchstart", "keydown", "pointerdown"];
const HOLD_MS = 4000;
let run = 0;
let cancelPrevious = null;

function targetOf(el) {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (!el) return 0;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  return Math.max(0, Math.min(max, Math.round(el.getBoundingClientRect().top + scrollY - margin)));
}

// Sections use content-visibility: auto, so ones never scrolled past still have an estimated height.
// Render everything up to the target once so the browser records real heights before we measure.
function measureAhead(el) {
  if (!el) return;
  const list = [...document.querySelectorAll(".cv, .cv-lite")].filter((n) => n === el || n.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
  list.forEach((n) => n.classList.add("cv-on"));
  void document.body.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => list.forEach((n) => n.classList.remove("cv-on"))));
}

const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

// Sections below the fold render lazily and settle their real height on the way down,
// so the destination is measured again on every frame instead of once at the start.
export function scrollToSection(id, { onDone, focus = true } = {}) {
  const el = id === "home" ? null : document.getElementById(id);
  if (id !== "home" && !el) return;
  cancelPrevious?.();
  measureAhead(el);
  const token = ++run;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = scrollY;
  const distance = Math.abs(targetOf(el) - start);
  const duration = reduce || distance < 2 ? 0 : Math.min(1200, 380 + Math.sqrt(distance) * 8);
  let began = 0;
  let last = NaN;
  let steady = 0;

  let observer = null;
  let release = 0;
  const stop = () => {
    STOP.forEach((type) => removeEventListener(type, interrupt, true));
    observer?.disconnect();
    clearTimeout(release);
  };
  // Sections above the target can still finish hydrating after arrival and change height.
  // Keep the target pinned under the navbar until the layout is quiet or the visitor takes over.
  const hold = () => {
    if (typeof ResizeObserver === "undefined") return stop();
    let queued = false;
    const deadline = performance.now() + HOLD_MS;
    observer = new ResizeObserver(() => {
      if (queued || token !== run) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (token !== run) return;
        const goal = targetOf(el);
        if (Math.abs(scrollY - goal) > 1) scrollTo({ top: goal, behavior: "instant" });
        clearTimeout(release);
        release = setTimeout(stop, Math.max(1500, deadline - performance.now()));
      });
    });
    observer.observe(document.body);
    release = setTimeout(stop, HOLD_MS);
  };
  const finish = (reached) => {
    if (reached) hold();
    else stop();
    if (reached && focus && el) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
    onDone?.(reached);
  };
  function interrupt(e) {
    if (e.type === "keydown" && !/^(Arrow|Page|Home|End|Space| )/.test(e.key)) return;
    run += 1;
    finish(false);
  }
  STOP.forEach((type) => addEventListener(type, interrupt, { capture: true, passive: true }));
  cancelPrevious = stop;

  const frame = (now) => {
    if (token !== run) return;
    began ||= now;
    const p = duration ? Math.min(1, (now - began) / duration) : 1;
    const goal = targetOf(el);
    scrollTo({ top: p < 1 ? start + (goal - start) * ease(p) : goal, behavior: "instant" });
    if (p >= 1) {
      steady = Math.abs(goal - last) < 1 && Math.abs(scrollY - goal) < 2 ? steady + 1 : 0;
      last = goal;
      if (steady >= 4 || now - began > duration + 1500) return finish(true);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
