const DURATION = 30;
const COLORS = { bg: "#151311", dot: "#2c2824", paper: "#f4efe6", ink: "#0c0b0a", iris: "#9b87ff", lime: "#dcf763", muted: "#a9a297", bad: "#ff6b81" };

const rand = (a, b) => a + Math.random() * (b - a);

export function createGame(canvas, { onScore, onTime, onEnd }) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;
  let raf = 0;
  let last = 0;
  let elapsed = 0;
  let spawnIn = 0;
  let running = false;
  let shake = 0;
  let lastSecond = DURATION;
  const bugs = [];
  const bits = [];
  const texts = [];
  const stats = { score: 0, hits: 0, combo: 0, maxCombo: 0, features: 0, lastHit: 0 };

  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (!running) draw(0);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const level = () => Math.min(1, elapsed / DURATION);

  const spawn = () => {
    const roll = Math.random();
    const kind = elapsed > 4 && roll < 0.17 ? "feature" : roll > 0.88 ? "crit" : "bug";
    const edge = Math.floor(rand(0, 4));
    const pad = 30;
    const x = edge === 0 ? -pad : edge === 1 ? W + pad : rand(pad, W - pad);
    const y = edge === 2 ? -pad : edge === 3 ? H + pad : rand(pad, H - pad);
    const toward = Math.atan2(H / 2 + rand(-H / 4, H / 4) - y, W / 2 + rand(-W / 4, W / 4) - x);
    const base = kind === "crit" ? 230 : kind === "feature" ? 70 : 110;
    bugs.push({
      kind,
      x,
      y,
      a: toward,
      turn: 0,
      speed: base * (1 + level() * 0.9) * rand(0.85, 1.15),
      r: (kind === "crit" ? 16 : kind === "feature" ? 20 : 18) * (W > 640 ? 1.2 : 1),
      age: 0,
      life: kind === "feature" ? 3.6 : kind === "crit" ? 4.5 : 7,
      leg: rand(0, 6),
      out: 0,
    });
  };

  const float = (x, y, text, color, size = 18) => texts.push({ x, y, text, color, size, age: 0 });

  const splat = (x, y, color, n = 14) => {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(60, 260);
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(1.5, 4.5), color, age: 0, life: rand(0.35, 0.7) });
    }
  };

  const hit = (px, py) => {
    if (!running) return;
    let best = null;
    let bestD = Infinity;
    for (const b of bugs) {
      if (b.out) continue;
      const d = Math.hypot(b.x - px, b.y - py);
      const reach = b.r * 1.9 + 6;
      if (d < reach && d < bestD) {
        best = b;
        bestD = d;
      }
    }
    const now = performance.now();
    if (!best) {
      stats.combo = 0;
      float(px, py, "meleset", COLORS.muted, 13);
      onScore({ ...stats });
      return;
    }
    best.out = 1;
    if (best.kind === "feature") {
      stats.score = Math.max(0, stats.score - 2);
      stats.combo = 0;
      stats.features += 1;
      shake = 0.35;
      splat(best.x, best.y, COLORS.bad, 10);
      float(best.x, best.y, "itu fitur! -2", COLORS.bad);
    } else {
      stats.combo = now - stats.lastHit < 900 ? stats.combo + 1 : 1;
      stats.lastHit = now;
      stats.maxCombo = Math.max(stats.maxCombo, stats.combo);
      const mult = 1 + Math.floor(stats.combo / 5);
      const gain = (best.kind === "crit" ? 3 : 1) * mult;
      stats.score += gain;
      stats.hits += 1;
      splat(best.x, best.y, best.kind === "crit" ? COLORS.iris : COLORS.paper);
      float(best.x, best.y, mult > 1 ? `+${gain} x${mult}` : `+${gain}`, best.kind === "crit" ? COLORS.iris : COLORS.lime);
    }
    onScore({ ...stats });
  };

  const onDown = (e) => {
    if (!running) return;
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    hit(e.clientX - r.left, e.clientY - r.top);
  };
  canvas.addEventListener("pointerdown", onDown);

  const drawBug = (b) => {
    const fade = b.out ? Math.max(0, 1 - b.out * 4) : Math.min(1, b.age * 5, (b.life - b.age) * 3 + 0.2);
    if (fade <= 0) return;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(b.x, b.y);
    if (b.kind === "feature") {
      const s = 1 + Math.sin(b.age * 6) * 0.05;
      ctx.scale(s, s);
      ctx.fillStyle = COLORS.lime;
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-2, 6);
      ctx.lineTo(8, -6);
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.rotate(b.a + Math.PI / 2);
    const body = b.kind === "crit" ? COLORS.iris : COLORS.paper;
    const r = b.r;
    ctx.strokeStyle = body;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    const swing = Math.sin(b.leg) * 4;
    for (const side of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const y = i * r * 0.45;
        const s = (i % 2 === 0 ? swing : -swing) * side;
        ctx.beginPath();
        ctx.moveTo(side * r * 0.5, y);
        ctx.lineTo(side * r * 1.1, y + s);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(-3, -r * 0.95);
    ctx.lineTo(-7, -r * 1.45 + swing * 0.3);
    ctx.moveTo(3, -r * 0.95);
    ctx.lineTo(7, -r * 1.45 - swing * 0.3);
    ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.15, r * 0.62, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(0, -r * 0.72, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-0.8, -r * 0.35, 1.6, r * 1.2);
    ctx.beginPath();
    ctx.arc(-r * 0.28, r * 0.05, r * 0.12, 0, Math.PI * 2);
    ctx.arc(r * 0.28, r * 0.35, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  function draw(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shake > 0) {
      shake = Math.max(0, shake - dt);
      ctx.translate(rand(-6, 6) * shake * 2, rand(-6, 6) * shake * 2);
    }
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.fillStyle = COLORS.dot;
    for (let x = 14; x < W; x += 28) for (let y = 14; y < H; y += 28) ctx.fillRect(x, y, 2, 2);
    for (const b of bugs) drawBug(b);
    for (const p of bits) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = "center";
    for (const t of texts) {
      ctx.font = `800 ${t.size}px 'Inter Variable', 'Inter Fallback', sans-serif`;
      ctx.globalAlpha = Math.max(0, 1 - t.age / 0.9);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y - t.age * 50);
    }
    ctx.globalAlpha = 1;
  }

  const update = (dt) => {
    elapsed += dt;
    spawnIn -= dt;
    const alive = bugs.filter((b) => !b.out).length;
    if (spawnIn <= 0 && alive < 6 + Math.floor(level() * 8)) {
      spawn();
      spawnIn = 0.75 - level() * 0.45;
    }
    for (const b of bugs) {
      b.age += dt;
      b.leg += dt * b.speed * 0.12;
      if (b.out) {
        b.out += dt;
        continue;
      }
      const leaving = b.age > b.life;
      if (!leaving && Math.random() < dt * 1.6) b.turn = rand(-2.6, 2.6);
      if (!leaving) b.a += b.turn * dt;
      if (!leaving) {
        const m = 26;
        if (b.x < m) b.a = rand(-0.8, 0.8);
        else if (b.x > W - m) b.a = Math.PI + rand(-0.8, 0.8);
        if (b.y < m) b.a = Math.PI / 2 + rand(-0.8, 0.8);
        else if (b.y > H - m) b.a = -Math.PI / 2 + rand(-0.8, 0.8);
      }
      b.x += Math.cos(b.a) * b.speed * dt;
      b.y += Math.sin(b.a) * b.speed * dt;
      if (leaving && (b.x < -40 || b.x > W + 40 || b.y < -40 || b.y > H + 40)) b.out = 0.25;
      if (b.kind === "feature" && leaving) b.out = 0.0001;
    }
    for (let i = bugs.length - 1; i >= 0; i--) if (bugs[i].out > 0.25) bugs.splice(i, 1);
    for (const p of bits) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.9;
      p.vy *= 0.9;
    }
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].age > bits[i].life) bits.splice(i, 1);
    for (const t of texts) t.age += dt;
    for (let i = texts.length - 1; i >= 0; i--) if (texts[i].age > 0.9) texts.splice(i, 1);
    if (stats.combo && performance.now() - stats.lastHit > 900) {
      stats.combo = 0;
      onScore({ ...stats });
    }
    const left = Math.max(0, Math.ceil(DURATION - elapsed));
    if (left !== lastSecond) {
      lastSecond = left;
      onTime(left);
    }
  };

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw(dt);
    if (elapsed >= DURATION) {
      running = false;
      raf = 0;
      onEnd({ ...stats });
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (running && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  resize();

  return {
    start() {
      bugs.length = 0;
      bits.length = 0;
      texts.length = 0;
      Object.assign(stats, { score: 0, hits: 0, combo: 0, maxCombo: 0, features: 0, lastHit: 0 });
      elapsed = 0;
      spawnIn = 0;
      lastSecond = DURATION;
      running = true;
      onScore({ ...stats });
      onTime(DURATION);
      for (let i = 0; i < 3; i++) spawn();
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}

export const GAME_SECONDS = DURATION;
