import { useEffect, useRef, useState } from "react";

const GRAVITY = 2600;
const ROPE_K = 140;
const CLIP_Y = 14;
const SAG = GRAVITY / ROPE_K;

function makeRope(px, py, length) {
  const dist = Math.hypot(px, py);
  const slack = Math.max(0, length - dist);
  const cx = px / 2 + slack * 0.35 * Math.sign(px || 1);
  const cy = py / 2 + slack * 0.9;
  return `M0 0 Q${cx.toFixed(1)} ${cy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
}

export function LanyardCard({ className = "" }) {
  const stage = useRef(null);
  const pivot = useRef(null);
  const card = useRef(null);
  const strap = useRef(null);
  const stitch = useRef(null);
  const rope = useRef(null);
  const restRope = useRef(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const el = card.current;
    const length = () => parseFloat(getComputedStyle(stage.current).getPropertyValue("--L")) || 200;
    let L = 0;
    const s = { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, ry: 0, drag: null, tx: 0, ty: 0, raf: 0, last: 0 };
    const measure = () => {
      if (s.raf || s.drag) return;
      L = length();
      Object.assign(s, { x: 0, y: L + SAG, tx: 0, ty: L + SAG, vx: 0, vy: 0, a: 0, va: 0, ry: 0 });
    };

    const draw = () => {
      const d = makeRope(s.x, s.y - SAG, L);
      strap.current.setAttribute("d", d);
      stitch.current.setAttribute("d", d);
      el.style.transform = `perspective(900px) translate(${s.x.toFixed(2)}px, ${(s.y - SAG - L).toFixed(2)}px) rotate(${s.a.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
    };

    const step = (now) => {
      const dt = Math.min(0.032, (now - s.last) / 1000 || 0.016);
      s.last = now;
      if (s.drag) {
        const px = s.x;
        const py = s.y;
        const f = Math.min(1, dt * 28);
        s.x += (s.tx - s.x) * f;
        s.y += (s.ty - s.y) * f;
        s.vx = (s.x - px) / dt;
        s.vy = (s.y - py) / dt;
      } else {
        let ax = 0;
        let ay = GRAVITY;
        const d = Math.hypot(s.x, s.y);
        if (d > L) {
          const nx = s.x / d;
          const ny = s.y / d;
          const stretch = d - L;
          ax -= nx * stretch * ROPE_K;
          ay -= ny * stretch * ROPE_K;
          const out = s.vx * nx + s.vy * ny;
          if (out > 0) {
            s.vx -= nx * out * 0.12;
            s.vy -= ny * out * 0.12;
          }
        }
        s.vx += ax * dt;
        s.vy += ay * dt;
        const damp = Math.pow(0.2, dt);
        s.vx *= damp;
        s.vy *= damp;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }

      const target = (Math.atan2(-s.x, Math.max(1, s.y - SAG)) * 180) / Math.PI + Math.max(-30, Math.min(30, -s.vx * 0.012));
      s.va += ((target - s.a) * 90 - s.va * 9) * dt;
      s.a += s.va * dt;
      const ryTarget = Math.max(-38, Math.min(38, s.vx * 0.035));
      s.ry += (ryTarget - s.ry) * Math.min(1, dt * 8);
      draw();

      const resting =
        !s.drag &&
        Math.abs(s.vx) + Math.abs(s.vy) < 6 &&
        Math.abs(s.x) < 1.2 &&
        Math.abs(s.y - SAG - L) < 0.6 &&
        Math.abs(s.a) < 0.2 &&
        Math.abs(s.va) < 0.2 &&
        Math.abs(s.ry) < 0.4;
      if (resting) {
        Object.assign(s, { x: 0, y: L + SAG, vx: 0, vy: 0, a: 0, va: 0, ry: 0, raf: 0 });
        el.style.transform = "";
        rope.current.style.display = "none";
        restRope.current.style.display = "";
        return;
      }
      s.raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (s.raf) return;
      rope.current.style.display = "";
      restRope.current.style.display = "none";
      s.last = performance.now();
      s.raf = requestAnimationFrame(step);
    };

    const local = (e) => {
      const r = pivot.current.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const down = (e) => {
      if (e.button > 0) return;
      measure();
      el.setPointerCapture(e.pointerId);
      const p = local(e);
      s.drag = { ox: p.x - s.x, oy: p.y - (s.y - SAG), id: e.pointerId };
      s.tx = s.x;
      s.ty = s.y;
      el.classList.add("cursor-grabbing");
      wake();
    };
    const move = (e) => {
      if (!s.drag || e.pointerId !== s.drag.id) return;
      const p = local(e);
      s.tx = p.x - s.drag.ox;
      s.ty = p.y - s.drag.oy + SAG;
    };
    const up = (e) => {
      if (!s.drag || e.pointerId !== s.drag.id) return;
      s.drag = null;
      el.classList.remove("cursor-grabbing");
      s.vx = Math.max(-4000, Math.min(4000, s.vx));
      s.vy = Math.max(-4000, Math.min(4000, s.vy));
      wake();
    };
    const nudge = (e) => {
      if (e.pointerType !== "mouse" || s.drag) return;
      measure();
      s.vx += (e.movementX || 0) * 18;
      wake();
    };
    const resize = () => {
      if (s.raf) L = length();
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", nudge);
    addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(s.raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", nudge);
      removeEventListener("resize", resize);
    };
  }, []);

  const flip = () => setFlipped((f) => !f);

  return (
    <div ref={stage} data-depth="0.28" className={`lanyard-stage ${className}`}>
      <div ref={pivot} className="rig-swing absolute left-1/2 top-0 z-30 h-0 w-0">
        <button
          type="button"
          onClick={flip}
          aria-pressed={flipped}
          className="sr-only focus:not-sr-only focus:absolute focus:-left-16 focus:top-2 focus:z-40 focus:whitespace-nowrap focus:rounded-full focus:bg-lime focus:px-3 focus:py-1.5 focus:text-xs focus:font-bold focus:text-ink"
        >
          Balik kartu ID
        </button>
        <span ref={restRope} className="strap-rest pointer-events-none absolute -left-1.5 top-0 h-[var(--L)] w-3 rounded-full" aria-hidden="true" />
        <svg ref={rope} style={{ display: "none" }} className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden="true">
          <path ref={strap} d="M0 0 L0 260" fill="none" stroke="#9b87ff" strokeWidth="12" strokeLinecap="round" />
          <path ref={stitch} d="M0 0 L0 260" fill="none" stroke="#0c0b0a" strokeOpacity="0.6" strokeWidth="3.4" strokeLinecap="round" className="strap" />
        </svg>
        <div
          ref={card}
          onDoubleClick={flip}
          className="lanyard-card absolute cursor-grab [perspective:1200px]"
          style={{ left: "calc(var(--W) / -2)", top: `calc(var(--L) - ${CLIP_Y}px)`, width: "var(--W)", transformOrigin: `50% ${CLIP_Y}px` }}
        >
          <div className="absolute left-1/2 top-0 z-20 h-7 w-11 -translate-x-1/2 -translate-y-1/2 rounded-md border border-black/40 bg-gradient-to-b from-zinc-200 to-zinc-500 shadow-md">
            <span className="absolute left-1/2 top-1.5 h-2 w-5 -translate-x-1/2 rounded-full bg-zinc-700" />
          </div>
          <div
            className="relative transition-transform duration-700 [transform-style:preserve-3d]"
            style={{ transform: flipped ? "rotateY(180deg)" : "none", transitionTimingFunction: "cubic-bezier(0.34, 1.4, 0.5, 1)" }}
          >
            <div className="card-face relative overflow-hidden rounded-[30px] bg-paper p-3 pb-4 text-ink shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
              <div className="mx-auto mb-3 mt-1 h-2.5 w-14 rounded-full bg-ink/80" />
              <div className="relative aspect-[3/4] overflow-hidden rounded-b-[18px] rounded-t-[999px] bg-ink">
                <img
                  src="/profile/ganigustio-320.webp"
                  srcSet="/profile/ganigustio-320.webp 320w, /profile/ganigustio-640.webp 640w"
                  sizes="(min-width: 1024px) 250px, 210px"
                  width="320"
                  height="426"
                  alt="Foto Gani Gustio"
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover"
                />
                <span className="absolute bottom-3 right-3 rotate-[-8deg] rounded-full bg-lime px-2.5 py-1 font-hand text-base leading-none text-ink">hai!</span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2 px-1">
                <div>
                  <p className="text-[1.35rem] font-extrabold leading-none tracking-tight">Gani Gustio</p>
                  <p className="mt-1.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/70 lg:text-[11px] lg:tracking-[0.18em]">Full Stack Developer</p>
                </div>
                <span className="mb-0.5 h-3.5 w-3.5 shrink-0 rounded-full bg-iris" />
              </div>
            </div>

            <div className="card-face card-back absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[30px] bg-ink p-6 text-paper ring-1 ring-line">
              <div>
                <div className="mx-auto mb-6 h-2.5 w-14 rounded-full bg-line" />
                <p className="font-hand text-[1.7rem] leading-tight text-lime">Kalau nemu kartu ini, ajak ngobrol ya.</p>
                <p className="mt-4 text-sm leading-relaxed text-muted">Biasanya ngoding pakai Laravel, React, dan Go, dari database sampai tampilan.</p>
              </div>
              <div>
                <div className="flex h-10 items-stretch gap-[3px]" aria-hidden="true">
                  {Array.from({ length: 28 }, (_, i) => (
                    <span key={i} className="bg-paper/80" style={{ width: i % 5 === 0 ? 4 : i % 3 === 0 ? 2 : 1 }} />
                  ))}
                </div>
                <p className="mt-2 text-xs font-semibold tracking-[0.2em] text-muted">GITHUB · MAX-CODEVS369</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
