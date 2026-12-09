const COLORS = ["#9b87ff", "#dcf763", "#f4efe6", "#7dd3c0", "#f472b6", "#93c5fd", "#facc15"];
const BG = "#151311";
const DOT = "#2c2824";
const INK = "#0c0b0a";

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)}, ${c((n >> 8) & 255)}, ${c(n & 255)})`;
};

export function createGame(canvas, { names, onScore, onEnd }) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;
  let raf = 0;
  let last = 0;
  let state = "idle";
  let cam = 0;
  let shake = 0;
  let flash = 0;
  let base = 220;
  let bh = 32;
  const blocks = [];
  const debris = [];
  const pops = [];
  let mover = null;
  let streak = 0;
  let perfects = 0;

  const ground = () => H - 40;
  const yOf = (i) => ground() - (i + 1) * bh;
  const speed = () => Math.min(560, 170 + blocks.length * 16);
  const color = (i) => COLORS[i % COLORS.length];
  const label = (i) => names[i % names.length];

  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    base = Math.min(W * 0.5, 250);
    bh = W < 480 ? 30 : 34;
    if (state !== "playing") {
      if (!blocks.length) reset();
      draw(0);
    }
  };

  const reset = () => {
    blocks.length = 0;
    debris.length = 0;
    pops.length = 0;
    blocks.push({ x: W / 2 - base / 2, w: base, color: color(0), name: label(0) });
    streak = 0;
    perfects = 0;
    cam = 0;
    spawn();
  };

  const spawn = () => {
    const i = blocks.length;
    const top = blocks[i - 1];
    const fromLeft = i % 2 === 1;
    mover = { x: fromLeft ? -top.w : W, w: top.w, dir: fromLeft ? 1 : -1, color: color(i), name: label(i), y: yOf(i) - 60, vy: 0 };
  };

  const drawBlock = (x, y, w, c, name, alpha = 1, rot = 0) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x + w / 2, y + bh / 2);
    if (rot) ctx.rotate(rot);
    const d = Math.min(8, bh * 0.25);
    ctx.fillStyle = shade(c, 1.12);
    ctx.beginPath();
    ctx.moveTo(-w / 2, -bh / 2);
    ctx.lineTo(-w / 2 + d, -bh / 2 - d);
    ctx.lineTo(w / 2 + d, -bh / 2 - d);
    ctx.lineTo(w / 2, -bh / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(c, 0.62);
    ctx.beginPath();
    ctx.moveTo(w / 2, -bh / 2);
    ctx.lineTo(w / 2 + d, -bh / 2 - d);
    ctx.lineTo(w / 2 + d, bh / 2 - d);
    ctx.lineTo(w / 2, bh / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c;
    ctx.fillRect(-w / 2, -bh / 2, w, bh);
    if (name && w > 34) {
      ctx.fillStyle = INK;
      ctx.font = `800 ${Math.round(bh * 0.42)}px 'Inter Variable', 'Inter Fallback', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      let text = name;
      while (text.length > 2 && ctx.measureText(text).width > w - 12) text = text.slice(0, -1);
      if (text !== name) text = text.slice(0, -1) + "…";
      ctx.fillText(text, 0, 1);
    }
    ctx.restore();
  };

  function draw(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let sx = 0;
    if (shake > 0) {
      shake = Math.max(0, shake - dt);
      sx = (Math.random() - 0.5) * shake * 30;
    }
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    const par = (cam * 0.35) % 28;
    ctx.fillStyle = DOT;
    for (let x = 14; x < W; x += 28) for (let y = -28 + par; y < H; y += 28) ctx.fillRect(x, y, 2, 2);
    const far = (cam * 0.15) % 140;
    ctx.fillStyle = "rgba(244,239,230,0.05)";
    for (let y = -140 + far; y < H; y += 140) {
      ctx.beginPath();
      ctx.arc(W * 0.15, y + 30, 22, 0, Math.PI * 2);
      ctx.arc(W * 0.85, y + 100, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(sx, cam);
    ctx.fillStyle = "#1d1a17";
    ctx.fillRect(0, ground(), W, 400);
    ctx.fillStyle = "#2c2824";
    ctx.fillRect(0, ground(), W, 2);
    blocks.forEach((b, i) => drawBlock(b.x, yOf(i), b.w, b.color, b.name));
    if (mover && state === "playing") drawBlock(mover.x, mover.y, mover.w, mover.color, mover.name);
    for (const d of debris) drawBlock(d.x, d.y, d.w, d.color, "", Math.max(0, 1 - d.age / 1.6), d.rot);
    ctx.textAlign = "center";
    for (const p of pops) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / 0.9);
      ctx.fillStyle = p.color;
      ctx.font = `800 ${p.size}px 'Inter Variable', 'Inter Fallback', sans-serif`;
      ctx.fillText(p.text, p.x, p.y - p.age * 46);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (flash > 0) {
      flash = Math.max(0, flash - dt * 2.5);
      ctx.fillStyle = `rgba(220,247,99,${flash * 0.12})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  const drop = () => {
    if (state !== "playing" || !mover) return;
    const i = blocks.length;
    const top = blocks[i - 1];
    const left = Math.max(mover.x, top.x);
    const right = Math.min(mover.x + mover.w, top.x + top.w);
    const overlap = right - left;
    const y = yOf(i);

    if (overlap <= 0) {
      debris.push({ x: mover.x, y: mover.y, w: mover.w, color: mover.color, vy: 0, vx: mover.dir * 120, rot: 0, vr: mover.dir * 2.5, age: 0 });
      mover = null;
      shake = 0.4;
      state = "ending";
      setTimeout(() => {
        state = "over";
        onEnd({ height: blocks.length - 1, perfects, stack: blocks.slice(1).map((b) => b.name) });
      }, 900);
      return;
    }

    if (Math.abs(mover.x - top.x) < 6) {
      streak += 1;
      perfects += 1;
      flash = 1;
      const grow = streak >= 3 ? Math.min(base - top.w, 14) : 0;
      blocks.push({ x: top.x - grow / 2, w: top.w + grow, color: mover.color, name: mover.name });
      pops.push({ x: top.x + top.w / 2, y: y - 10, text: streak > 1 ? `pas! x${streak}` : "pas!", color: "#dcf763", size: 20, age: 0 });
    } else {
      streak = 0;
      blocks.push({ x: left, w: overlap, color: mover.color, name: mover.name });
      const cutLeft = mover.x < top.x;
      const cx = cutLeft ? mover.x : right;
      const cw = mover.w - overlap;
      debris.push({ x: cx, y, w: cw, color: mover.color, vy: -60, vx: (cutLeft ? -1 : 1) * 90, rot: 0, vr: (cutLeft ? -1 : 1) * 3, age: 0 });
    }
    onScore({ height: blocks.length - 1, streak });
    spawn();
  };

  const update = (dt) => {
    if (mover) {
      const target = yOf(blocks.length);
      mover.y += (target - mover.y) * Math.min(1, dt * 12);
      if (state === "playing") {
        mover.x += mover.dir * speed() * dt;
        const lo = -mover.w * 0.6;
        const hi = W - mover.w * 0.4;
        if (mover.x > hi) {
          mover.x = hi;
          mover.dir = -1;
        } else if (mover.x < lo) {
          mover.x = lo;
          mover.dir = 1;
        }
      }
    }
    for (const d of debris) {
      d.age += dt;
      d.vy += 1800 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vr * dt;
    }
    for (let i = debris.length - 1; i >= 0; i--) if (debris[i].age > 1.6) debris.splice(i, 1);
    for (const p of pops) p.age += dt;
    for (let i = pops.length - 1; i >= 0; i--) if (pops[i].age > 0.9) pops.splice(i, 1);
    const want = Math.max(0, (blocks.length + 1) * bh - H * 0.5);
    cam += (want - cam) * Math.min(1, dt * 4);
  };

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw(dt);
    const idle = state === "over" && !debris.length && !pops.length && shake === 0;
    raf = idle ? 0 : requestAnimationFrame(frame);
  };

  const run = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const onDown = (e) => {
    if (state !== "playing") return;
    e.preventDefault();
    drop();
  };
  const onKey = (e) => {
    if (state !== "playing" || (e.key !== " " && e.key !== "Enter")) return;
    e.preventDefault();
    drop();
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (state === "playing" || state === "ending") run();
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return {
    start() {
      reset();
      state = "playing";
      onScore({ height: 0, streak: 0 });
      canvas.focus({ preventScroll: true });
      run();
    },
    destroy() {
      state = "over";
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
