import { ACESFilmicToneMapping, CatmullRomCurve3, PCFShadowMap, MathUtils, Matrix4, PerspectiveCamera, Quaternion, Scene, Vector3, WebGLRenderer } from "three";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { buildStudio, STATIONS, WEIGHTS } from "./studio";

gsap.registerPlugin(ScrollToPlugin);

// The navbar knows seven sections; the in-between stops light up the one they belong to.
const NAV = { home: "home", about: "about", divider: "about", skills: "skills", projects: "projects", certificates: "certificates", game: "game", contact: "contact", chat: "contact", footer: "contact" };

// Extra points the camera passes through between two stops, so it walks through the open door
// instead of through the glass.
const VIA = {
  0: [
    [0.3, 1.7, 6.2],
    [-0.4, 1.66, 3.4],
  ],
  8: [
    [-1.2, 1.7, 2.6],
    [-0.2, 1.72, 5.6],
  ],
};

const UP = new Vector3(0, 1, 0);
const FOV = 50;
const NAV_PX = 64;

/** The studio needs WebGL2 and a screen big enough to read the panels; the page decided the rest early. */
export function canRunWorld() {
  if (!document.documentElement.classList.contains("studio")) return false;
  // WebGL2 itself is checked by creating the renderer: a throwaway test context here would cost a GPU
  // context on every visit, and browsers drop the oldest ones when there are too many.
  return innerWidth >= 900 && innerHeight >= 520 && "WebGL2RenderingContext" in window;
}

/**
 * Builds the studio and returns its panel hosts (one empty element per section, for React to fill), or
 * null when this device should keep the normal page.
 */
export function startWorld({ onFallback } = {}) {
  if (!canRunWorld()) return null;
  const root = document.documentElement;
  const mobile = matchMedia("(pointer: coarse)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "world-canvas";
  canvas.setAttribute("aria-hidden", "true");

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    if (!renderer.capabilities.isWebGL2) throw new Error("no webgl2");
  } catch {
    return null;
  }
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const camera = new PerspectiveCamera(FOV, innerWidth / innerHeight, 0.05, 900);
  const studio = buildStudio({ renderer, mobile });

  let progress = 0;
  let tween = null;
  let stopY = [];

  // The HTML layer: real page content, placed in the same 3D space and drawn by the browser.
  const css = new CSS3DRenderer();
  css.domElement.className = "studio-css";
  // The page's own <main> is hidden while the studio shows; the room's panels are the main content now.
  css.domElement.setAttribute("role", "main");
  const cssScene = new Scene();
  const hosts = {};
  const panels = studio.surfaces.map((s, i) => {
    const el = document.createElement("div");
    el.className = `studio-panel studio-panel--${s.id}`;
    el.style.width = `${s.px}px`;
    el.dataset.station = s.id;
    const obj = new CSS3DObject(el);
    el.style.userSelect = "auto";
    const k = s.width / s.px;
    obj.position.copy(s.position);
    obj.quaternion.copy(s.quaternion);
    obj.scale.setScalar(k);
    cssScene.add(obj);
    hosts[s.id] = el;
    // Tabbing into a panel that isn't in front of the camera walks there.
    el.addEventListener("focusin", () => {
      if (Math.round(progress) !== i) go(s.id);
    });
    return { s, el, k, h: 0, shown: -1 };
  });

  const track = document.createElement("div");
  track.className = "studio-track";
  track.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas, css.domElement);
  document.body.append(track);

  // ---- render scale that follows the device ----
  const maxScale = Math.min(devicePixelRatio || 1, 1.5);
  let scale = Math.min(maxScale, 1);
  const size = () => {
    renderer.setPixelRatio(scale);
    renderer.setSize(innerWidth, innerHeight, false);
    css.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    studio.resize(scale);
  };

  // ---- where the camera stands for each section ----
  const stops = STATIONS.map(() => ({ pos: new Vector3(), quat: new Quaternion() }));
  // Playing the arcade: the camera leans in until the cabinet's screen fills the view.
  const GAME = STATIONS.indexOf("game");
  const close = { pos: new Vector3(), quat: new Quaternion() };
  let curve = null;
  let index = [];
  const m4 = new Matrix4();
  const frameStops = () => {
    const tan = Math.tan(MathUtils.degToRad(FOV / 2));
    const nav = NAV_PX / innerHeight;
    const frame = ({ s, h }, stop, fill = s.fill ?? 0.84, yaw = s.yaw ?? 0) => {
      const center = s.position.clone();
      let look = center;
      if (s.camera) stop.pos.copy(s.camera.pos);
      else {
        const height = h || s.width * 0.6;
        const d = Math.max(height / 2 / (tan * (1 - nav) * fill), s.width / 2 / (tan * camera.aspect * fill), 0.45);
        const normal = new Vector3(0, 0, 1).applyQuaternion(s.quaternion).applyAxisAngle(UP, yaw);
        stop.pos.copy(center).addScaledVector(normal, d);
        // Keep the panel centred in the space under the navbar, not the whole screen.
        look = center.clone().addScaledVector(UP, nav * tan * d);
      }
      stop.quat.setFromRotationMatrix(m4.lookAt(stop.pos, look, UP));
    };
    panels.forEach((panel, i) => frame(panel, stops[i]));
    frame(panels[GAME], close, 0.92, 0);
    const points = [];
    index = [];
    stops.forEach((st, i) => {
      index.push(points.length);
      points.push(st.pos.clone());
      (VIA[i] || []).forEach((p) => points.push(new Vector3(...p)));
    });
    curve = new CatmullRomCurve3(points, false, "centripetal", 0.4);
  };

  // ---- scrolling: the page is a tall empty track, and its position is the walk through the studio ----
  const layout = () => {
    let y = 0;
    stopY = WEIGHTS.map((w) => {
      const at = y;
      y += w * innerHeight;
      return at;
    });
    track.style.height = `${stopY[stopY.length - 1] + innerHeight}px`;
  };
  const scrollProgress = () => {
    const y = scrollY;
    for (let i = 0; i < stopY.length - 1; i++) {
      if (y < stopY[i + 1]) return i + Math.max(0, (y - stopY[i]) / (stopY[i + 1] - stopY[i]));
    }
    return stopY.length - 1;
  };

  function go(id, onDone, instant = false) {
    const i = STATIONS.indexOf(id);
    if (i < 0 || stopped) return;
    // A dialog that is still closing keeps the page locked: wait for it, or the scroll can't move.
    if (root.classList.contains("locked")) return void setTimeout(() => go(id, onDone, instant), 120);
    tween?.kill();
    unfocus();
    aim = i;
    const distance = Math.abs(i - progress);
    tween = gsap.to(window, {
      scrollTo: { y: stopY[i], autoKill: true },
      duration: instant ? 0 : Math.min(1.8, 0.62 + distance * 0.2),
      ease: "power2.inOut",
      onComplete: () => onDone?.(true),
      onInterrupt: () => onDone?.(false),
    });
  }

  // After the visitor stops scrolling, settle on the nearest section so a panel is always fully framed.
  let snapTimer = 0;
  let pointerDown = false;
  const snap = () => {
    if (pointerDown || tween?.isActive()) return;
    const i = Math.round(scrollProgress());
    if (Math.abs(scrollY - stopY[i]) < 2) return;
    tween = gsap.to(window, { scrollTo: { y: stopY[i], autoKill: true }, duration: 0.75, ease: "power2.out" });
  };
  const onScroll = () => {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(snap, 170);
  };

  // One wheel gesture or key press = one section. Free scrolling let a short flick end halfway and
  // spring back to where it started; now any deliberate scroll always arrives at the next stop.
  let aim = 0;
  let focused = false;
  let wheelAt = 0;
  let wheelAbs = 0;
  let wheelSum = 0;
  let stepEnd = 0;
  const unfocus = () => {
    if (!focused) return false;
    focused = false;
    quiet = 0;
    dispatchEvent(new CustomEvent("studio:unfocus"));
    return true;
  };
  const step = (dir) => {
    const from = tween?.isActive() ? aim : Math.round(scrollProgress());
    const i = MathUtils.clamp(from + dir, 0, STATIONS.length - 1);
    if (i === from) return;
    go(STATIONS[i], () => (stepEnd = performance.now()));
  };
  // A scrolling box (the chat's messages, a modal) owns the wheel over it: it scrolls, and at its top or
  // bottom it simply stops instead of carrying the whole studio along.
  const scrollBox = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      const oy = getComputedStyle(el).overflowY;
      if (oy === "auto" || oy === "scroll") return el;
    }
    return null;
  };
  const onWheel = (e) => {
    if (stopped || e.ctrlKey) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    const box = scrollBox(e.target);
    const inStudio = box?.closest(".studio-css");
    // A modal's own scrolling is native and smooth; only its ends are held, so the page stays put.
    if (box && !inStudio && (dy > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 0)) return;
    e.preventDefault();
    if (box) {
      // Chrome won't wheel-scroll a box inside the 3D layer's transforms by itself, so do it here.
      if (inStudio) box.scrollBy({ top: dy, behavior: Math.abs(dy) >= 50 ? "smooth" : "instant" });
      return;
    }
    if (root.classList.contains("locked")) return;
    const now = performance.now();
    const abs = Math.abs(dy);
    // A new flick, not the tail of the last one: a pause, a harder push, or the step long finished.
    const fresh = now - wheelAt > 160 || abs > wheelAbs * 1.6 + 8 || (stepEnd && now - stepEnd > 420);
    wheelAt = now;
    wheelAbs = abs;
    if (unfocus()) {
      stepEnd = now;
      wheelSum = 0;
      return;
    }
    if (tween?.isActive() || (!fresh && wheelSum === 0 && stepEnd)) return;
    wheelSum += dy;
    if (Math.abs(wheelSum) < 30) return;
    const dir = Math.sign(wheelSum);
    wheelSum = 0;
    stepEnd = 0;
    step(dir);
  };
  const KEYS = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 };
  const onKey = (e) => {
    if (stopped || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || root.classList.contains("locked")) return;
    const t = e.target;
    if (t.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true']")) return;
    if (focused) {
      // The game has the keyboard; leaving it takes a scroll or Tab.
      if (e.key === "Tab") unfocus();
      return;
    }
    if (e.key === " " && t.closest?.("button, a, summary, [role=button]")) return;
    let dir = KEYS[e.key];
    if (e.key === " " && e.shiftKey) dir = -1;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      return go(e.key === "Home" ? STATIONS[0] : STATIONS[STATIONS.length - 1]);
    }
    if (!dir) return;
    e.preventDefault();
    if (!e.repeat || !tween?.isActive()) step(dir);
  };
  const onDown = () => (pointerDown = true);
  const onUp = () => {
    pointerDown = false;
    onScroll();
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("wheel", onWheel, { passive: false });
  // A link or the address bar changing only the #hash: walk there like the navbar does.
  const onHash = () => go(decodeURIComponent(location.hash.slice(1)));
  addEventListener("hashchange", onHash);
  addEventListener("keydown", onKey);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  addEventListener("pointerdown", onDown, { passive: true });
  addEventListener("pointerup", onUp, { passive: true });
  addEventListener("pointercancel", onUp, { passive: true });

  // ---- panel sizes: known only once React has filled them ----
  const ro = new ResizeObserver(() => {
    panels.forEach((p) => {
      const h = p.el.offsetHeight * p.k;
      if (Math.abs(h - p.h) > 0.001) {
        p.h = h;
        p.s.resize(p.s.width, h);
      }
    });
    frameStops();
    quiet = 0;
  });
  panels.forEach((p) => ro.observe(p.el));

  const pointer = { x: 0, y: 0 };
  const toX = gsap.quickTo(pointer, "x", { duration: 1.4, ease: "power3.out" });
  const toY = gsap.quickTo(pointer, "y", { duration: 1.4, ease: "power3.out" });
  const onPointer = (e) => {
    if (e.pointerType !== "mouse") return;
    toX(e.clientX / innerWidth - 0.5);
    toY(e.clientY / innerHeight - 0.5);
  };
  addEventListener("pointermove", onPointer, { passive: true });

  // ---- the frame loop ----
  const pos = new Vector3();
  const q = new Quaternion();
  const sway = new Quaternion();
  let time = 0;
  let quiet = 0;
  let lastP = -1;
  let lastZ = 0;
  let zoom = 0;
  let lastPx = 0;
  let lastPy = 0;
  let station = "";
  let shown = false;
  let ready = false;
  let compiled = false;
  let started = false;
  let stopped = false;

  const smooth = (f) => f * f * (3 - 2 * f);
  const place = (p) => {
    const i = Math.min(STATIONS.length - 2, Math.floor(p));
    const f = smooth(MathUtils.clamp(p - i, 0, 1));
    const n = curve.points.length - 1;
    curve.getPoint((index[i] + (index[i + 1] - index[i]) * f) / n, pos);
    q.slerpQuaternions(stops[i].quat, stops[i + 1].quat, f);
  };

  const showPanels = (p) => {
    panels.forEach((panel, i) => {
      const a = MathUtils.clamp(1 - (Math.abs(p - i) - 0.06) / 0.45, 0, 1);
      const live = a > 0.7 && Math.abs(p - i) < 0.5;
      const key = Math.round(a * 50) + (live ? 100 : 0);
      if (key === panel.shown) return;
      panel.shown = key;
      panel.el.style.opacity = a.toFixed(2);
      panel.el.style.visibility = a < 0.01 ? "hidden" : "visible";
      panel.el.style.pointerEvents = live ? "auto" : "none";
      panel.el.inert = !live;
    });
  };

  let budgetFrames = 0;
  let budgetTime = 0;
  let goodWindows = 0;
  const deltas = new Float32Array(60);
  const adapt = (ms) => {
    // A one-off stall (a lazy chunk loading, a dialog mounting) says nothing about the GPU.
    if (ms > 100) return;
    deltas[budgetFrames] = ms;
    budgetFrames += 1;
    budgetTime += ms;
    if (budgetFrames < 60) return;
    const avg = budgetTime / budgetFrames;
    // Judge against the screen's real refresh interval (a laptop on battery may run at 30Hz).
    const frame = Math.max(6, deltas.sort()[12]);
    budgetFrames = 0;
    budgetTime = 0;
    goodWindows = avg < frame * 1.05 ? goodWindows + 1 : 0;
    let next = scale;
    if (avg > frame * 1.2) next = Math.max(0.5, scale * 0.85);
    else if (goodWindows >= 3 && scale < maxScale) {
      next = Math.min(maxScale, scale + 0.06);
      goodWindows = 0;
    }
    if (Math.abs(next - scale) > 0.01) {
      scale = next;
      size();
    }
  };

  const tick = (_t, ms) => {
    const dt = Math.min(0.05, ms / 1000);
    time += dt;
    const target = scrollProgress();
    // The scroll itself is already eased (wheel and keys tween it), so the camera only needs to smooth
    // out raw jumps such as a dragged scrollbar.
    progress += (target - progress) * (1 - Math.exp(-dt * 12));
    if (Math.abs(target - progress) < 0.0004) progress = target;
    if (shown && root.classList.contains("locked")) return;
    adapt(ms);

    zoom += ((focused ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 5));
    if (Math.abs((focused ? 1 : 0) - zoom) < 0.001) zoom = focused ? 1 : 0;
    const moving = Math.abs(zoom - lastZ) > 0.0001 || Math.abs(progress - lastP) > 0.00005 || Math.abs(pointer.x - lastPx) + Math.abs(pointer.y - lastPy) > 0.0005;
    lastP = progress;
    lastZ = zoom;
    lastPx = pointer.x;
    lastPy = pointer.y;
    quiet = moving ? 0 : quiet + 1;
    // Standing still, only the traffic below moves: half rate is plenty, and the HTML layer can rest.
    if (shown && quiet > 30 && quiet % 2) return;

    place(progress);
    if (zoom > 0) {
      const z = smooth(zoom);
      pos.lerp(close.pos, z);
      q.slerp(close.quat, z);
    }
    const still = 1 - zoom;
    camera.position.copy(pos);
    sway.setFromAxisAngle(UP, -pointer.x * 0.02 * still);
    camera.quaternion.copy(q).multiply(sway);
    camera.rotateX(-pointer.y * 0.012 * still);

    const near = STATIONS[Math.round(progress)];
    if (near !== station) {
      station = near;
      dispatchEvent(new CustomEvent("studio:station", { detail: { id: NAV[near], station: near, index: Math.round(progress) } }));
    }

    studio.update(time, dt);
    renderer.render(studio.scene, camera);
    if (quiet < 3 || !shown) {
      showPanels(progress);
      css.render(cssScene, camera);
    }

    if (!shown) {
      shown = true;
      root.classList.add("studio-ready");
      performance.mark?.("studio-ready");
    }
  };

  const start = () => {
    if (stopped || !compiled || !ready || started) return;
    started = true;
    progress = scrollProgress();
    gsap.ticker.add(tick);
  };

  layout();
  size();
  frameStops();
  place(0);
  camera.position.copy(pos);
  camera.quaternion.copy(q);
  renderer
    .compileAsync(studio.scene, camera)
    .catch(() => {})
    .then(() => {
      compiled = true;
      start();
    });
  // If the panels never report in, don't keep the loader up forever.
  const failsafe = setTimeout(() => {
    ready = true;
    start();
  }, 7000);

  const onResize = () => {
    if (innerWidth < 900 || innerHeight < 520) {
      stop();
      onFallback?.();
      return;
    }
    layout();
    size();
    frameStops();
    quiet = 0;
  };
  addEventListener("resize", onResize, { passive: true });

  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(failsafe);
    clearTimeout(snapTimer);
    tween?.kill();
    gsap.ticker.remove(tick);
    removeEventListener("scroll", onScroll);
    removeEventListener("wheel", onWheel);
    removeEventListener("hashchange", onHash);
    removeEventListener("keydown", onKey);
    removeEventListener("pointerdown", onDown);
    removeEventListener("pointerup", onUp);
    removeEventListener("pointercancel", onUp);
    removeEventListener("pointermove", onPointer);
    removeEventListener("resize", onResize);
    ro.disconnect();
    studio.dispose();
    renderer.dispose();
    canvas.remove();
    css.domElement.remove();
    track.remove();
    root.classList.remove("studio", "studio-ready");
  }
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      stop();
      onFallback?.();
    },
    { once: true },
  );

  return {
    hosts,
    go,
    stop,
    /** Lean in to the arcade so its screen fills the view (only while standing at it). */
    focusGame() {
      if (stopped || Math.round(progress) !== GAME) return;
      tween?.kill();
      if (Math.abs(scrollY - stopY[GAME]) > 2) scrollTo(0, stopY[GAME]);
      focused = true;
      quiet = 0;
    },
    /** React calls this once every panel has its content. */
    ready() {
      ready = true;
      clearTimeout(failsafe);
      start();
    },
  };
}
