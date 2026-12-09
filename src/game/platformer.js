const T = 32;
const ROWS = 12;
const PW = 22;
const PH = 28;
const C = {
  bg: "#151311",
  dot: "#2c2824",
  ground: "#1d1a17",
  groundDot: "#26221e",
  top: "#dcf763",
  plat: "#9b87ff",
  platDark: "#6f5fd0",
  paper: "#f4efe6",
  ink: "#0c0b0a",
  bug: "#fda4af",
  spike: "#f472b6",
  muted: "#a9a297",
};

function buildLevel() {
  const W = 124;
  const g = Array.from({ length: ROWS }, () => new Uint8Array(W));
  const coins = [];
  const bugs = [];
  const springs = [];
  const checks = [];
  const fill = (x0, x1, y0, y1, v) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) g[y][x] = v;
  };
  const ground = (x0, x1, h = 2) => fill(x0, x1, ROWS - h, ROWS - 1, 1);
  const plat = (x0, x1, y) => fill(x0, x1, y, y, 2);
  const spikes = (x0, x1, y) => fill(x0, x1, y, y, 3);
  const coin = (x0, x1, y) => {
    for (let x = x0; x <= x1; x++) coins.push({ x: x * T + T / 2, y: y * T + T / 2, got: false });
  };
  const bug = (x, top) => bugs.push({ x: x * T + 3, y: top * T - 20, w: 26, h: 20, vx: -50, dead: 0 });
  const spring = (x, top) => springs.push({ x: x * T + 4, y: top * T - 14, w: 24, h: 14, squash: 0 });
  const check = (x, top) => checks.push({ x: x * T + 8, y: top * T, on: false });

  ground(0, 18);
  coin(5, 7, 9);
  plat(10, 13, 7);
  coin(10, 13, 6);
  bug(15, 10);

  ground(22, 41);
  ground(29, 32, 4);
  coin(29, 32, 7);
  bug(25, 10);
  bug(36, 10);
  spikes(39, 39, 9);

  plat(42, 44, 7);
  coin(42, 44, 6);
  coin(45, 45, 8);

  ground(46, 62);
  spring(50, 10);
  plat(52, 57, 3);
  coin(52, 57, 2);
  bug(56, 10);
  check(59, 10);

  plat(64, 65, 8);
  plat(67, 68, 6);
  coin(64, 65, 7);

  ground(69, 88);
  coin(73, 76, 7);
  bug(74, 10);
  bug(80, 10);
  ground(83, 84, 3);
  ground(85, 86, 4);
  ground(87, 88, 5);
  coin(87, 88, 5);

  ground(93, 123);
  spikes(99, 102, 9);
  plat(98, 103, 7);
  coin(98, 103, 6);
  bug(106, 10);
  ground(110, 111, 3);
  ground(112, 113, 4);
  coin(114, 116, 9);
  check(95, 10);

  return { W, g, coins, bugs, springs, checks, goal: { x: 118 * T, y: 10 * T }, start: { x: 2 * T, y: 10 * T - PH } };
}

export function createGame(canvas, { onHud, onEnd }) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;
  let scale = 1;
  let viewW = 0;
  let raf = 0;
  let last = 0;
  let state = "idle";
  let lv = buildLevel();
  let p = null;
  let camX = 0;
  let time = 0;
  let lives = 3;
  let stomps = 0;
  let got = 0;
  let spawn = null;
  let shake = 0;
  const parts = [];
  const keys = { left: false, right: false, jump: false };
  let jumpBuffer = 0;
  let lastHud = "";

  const hud = () => {
    const h = { coins: got, total: lv.coins.length, lives, time: Math.floor(time) };
    const k = `${h.coins}|${h.lives}|${h.time}`;
    if (k !== lastHud) {
      lastHud = k;
      onHud(h);
    }
  };

  const tileAt = (cx, cy) => (cx < 0 || cx >= lv.W || cy < 0 || cy >= ROWS ? 0 : lv.g[cy][cx]);

  const burst = (x, y, color, n = 8, speed = 160) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.5 + Math.random() * 0.3, age: 0, color, size: 3 + Math.random() * 3 });
    }
  };

  const reset = () => {
    lv = buildLevel();
    spawn = { ...lv.start };
    p = { x: spawn.x, y: spawn.y, vx: 0, vy: 0, ground: false, coyote: 0, face: 1, sx: 1, sy: 1, inv: 0, run: 0 };
    camX = 0;
    time = 0;
    lives = 3;
    stomps = 0;
    got = 0;
    parts.length = 0;
    lastHud = "";
  };

  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    scale = H / (ROWS * T);
    viewW = W / scale;
    if (!p) reset();
    if (state !== "playing") draw();
  };

  const hurt = () => {
    if (p.inv > 0 || state !== "playing") return;
    lives -= 1;
    shake = 0.35;
    burst(p.x + PW / 2, p.y + PH / 2, C.paper, 14, 220);
    if (lives <= 0) {
      finish(false);
      return;
    }
    p.x = spawn.x;
    p.y = spawn.y;
    p.vx = 0;
    p.vy = 0;
    p.inv = 1.4;
  };

  const finish = (win) => {
    state = win ? "won" : "lost";
    keys.left = keys.right = keys.jump = false;
    const bonus = win ? lives * 100 + Math.max(0, 120 - Math.floor(time)) * 5 : 0;
    const score = got * 10 + stomps * 50 + bonus;
    setTimeout(() => {
      state = "over";
      onEnd({ win, score, coins: got, total: lv.coins.length, stomps, time: Math.floor(time), lives });
    }, win ? 1200 : 900);
  };

  const moveX = (dx) => {
    p.x += dx;
    const y0 = Math.floor(p.y / T);
    const y1 = Math.floor((p.y + PH - 0.01) / T);
    if (dx > 0) {
      const cx = Math.floor((p.x + PW) / T);
      for (let cy = y0; cy <= y1; cy++)
        if (tileAt(cx, cy) === 1) {
          p.x = cx * T - PW;
          p.vx = 0;
          break;
        }
    } else if (dx < 0) {
      const cx = Math.floor(p.x / T);
      for (let cy = y0; cy <= y1; cy++)
        if (tileAt(cx, cy) === 1) {
          p.x = (cx + 1) * T;
          p.vx = 0;
          break;
        }
    }
    p.x = Math.max(0, Math.min(lv.W * T - PW, p.x));
  };

  const moveY = (dy) => {
    const prevBottom = p.y + PH;
    p.y += dy;
    const x0 = Math.floor(p.x / T);
    const x1 = Math.floor((p.x + PW - 0.01) / T);
    const wasGround = p.ground;
    p.ground = false;
    if (dy > 0) {
      const cy = Math.floor((p.y + PH) / T);
      for (let cx = x0; cx <= x1; cx++) {
        const t = tileAt(cx, cy);
        if (t === 1 || (t === 2 && prevBottom <= cy * T + 0.5)) {
          p.y = cy * T - PH;
          if (!wasGround && p.vy > 380) {
            p.sx = 1.25;
            p.sy = 0.75;
            burst(p.x + PW / 2, p.y + PH, C.muted, 5, 90);
          }
          p.vy = 0;
          p.ground = true;
          break;
        }
      }
    } else if (dy < 0) {
      const cy = Math.floor(p.y / T);
      for (let cx = x0; cx <= x1; cx++)
        if (tileAt(cx, cy) === 1) {
          p.y = (cy + 1) * T;
          p.vy = 0;
          break;
        }
    }
  };

  const overlap = (a, bx, by, bw, bh) => a.x < bx + bw && a.x + PW > bx && a.y < by + bh && a.y + PH > by;

  const update = (dt) => {
    if (state === "playing") {
      time += dt;
      const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (dir) {
        p.vx += dir * (p.ground ? 2600 : 1700) * dt;
        p.face = dir;
      } else {
        p.vx *= Math.pow(p.ground ? 0.0008 : 0.15, dt);
      }
      p.vx = Math.max(-240, Math.min(240, p.vx));
      p.coyote = p.ground ? 0.1 : p.coyote - dt;
      jumpBuffer -= dt;
      if (jumpBuffer > 0 && p.coyote > 0) {
        p.vy = -700;
        p.coyote = 0;
        jumpBuffer = 0;
        p.sx = 0.75;
        p.sy = 1.3;
        p.ground = false;
      }
      if (!keys.jump && p.vy < -280) p.vy = -280;
      p.vy = Math.min(900, p.vy + 2000 * dt);
      moveX(p.vx * dt);
      moveY(p.vy * dt);
      p.run += Math.abs(p.vx) * dt;
      p.inv = Math.max(0, p.inv - dt);

      for (const s of lv.springs) {
        s.squash = Math.max(0, s.squash - dt * 4);
        if (p.vy >= 0 && overlap(p, s.x, s.y, s.w, s.h)) {
          p.vy = -1120;
          p.ground = false;
          p.coyote = 0;
          s.squash = 1;
          p.sx = 0.7;
          p.sy = 1.4;
          burst(s.x + s.w / 2, s.y, C.plat, 8, 140);
        }
      }

      for (const c of lv.coins) {
        if (!c.got && overlap(p, c.x - 8, c.y - 8, 16, 16)) {
          c.got = true;
          got += 1;
          burst(c.x, c.y, C.top, 6, 120);
        }
      }

      for (const ch of lv.checks) {
        if (!ch.on && p.x > ch.x) {
          ch.on = true;
          spawn = { x: ch.x, y: ch.y - PH };
          burst(ch.x + 4, ch.y - 60, C.top, 10, 140);
        }
      }

      const cx0 = Math.floor(p.x / T);
      const cx1 = Math.floor((p.x + PW - 0.01) / T);
      const cy0 = Math.floor(p.y / T);
      const cy1 = Math.floor((p.y + PH - 0.01) / T);
      for (let cx = cx0; cx <= cx1; cx++)
        for (let cy = cy0; cy <= cy1; cy++)
          if (tileAt(cx, cy) === 3 && p.y + PH > cy * T + 14) hurt();

      if (p.y > ROWS * T + 60) {
        p.inv = 0;
        hurt();
      }

      if (p.x + PW > lv.goal.x) {
        p.vx = 0;
        burst(lv.goal.x, lv.goal.y - 80, C.top, 24, 260);
        finish(true);
      }
    }

    for (const b of lv.bugs) {
      if (b.dead) {
        b.dead += dt;
        continue;
      }
      if (Math.abs(b.x - camX - viewW / 2) > viewW) continue;
      const nx = b.x + b.vx * dt;
      const ahead = b.vx > 0 ? nx + b.w : nx;
      const cx = Math.floor(ahead / T);
      const below = Math.floor((b.y + b.h + 2) / T);
      const mid = Math.floor((b.y + b.h / 2) / T);
      if (tileAt(cx, mid) === 1 || tileAt(cx, below) === 0 || tileAt(cx, below) === 3) b.vx = -b.vx;
      else b.x = nx;
      if (state === "playing" && overlap(p, b.x, b.y, b.w, b.h)) {
        if (p.vy > 0 && p.y + PH - p.vy * dt <= b.y + 10) {
          b.dead = 0.001;
          stomps += 1;
          p.vy = keys.jump ? -620 : -460;
          burst(b.x + b.w / 2, b.y + b.h / 2, C.bug, 10, 180);
        } else hurt();
      }
    }

    for (const pt of parts) {
      pt.age += dt;
      pt.vy += 600 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].age > parts[i].life) parts.splice(i, 1);

    p.sx += (1 - p.sx) * Math.min(1, dt * 12);
    p.sy += (1 - p.sy) * Math.min(1, dt * 12);
    shake = Math.max(0, shake - dt);

    const target = Math.max(0, Math.min(lv.W * T - viewW, p.x - viewW * 0.38));
    camX += (target - camX) * Math.min(1, dt * 6);
    hud();
  };

  const drawPlayer = () => {
    if (p.inv > 0 && Math.floor(p.inv * 12) % 2 === 0) return;
    ctx.save();
    ctx.translate(p.x + PW / 2, p.y + PH);
    ctx.scale(p.sx, p.sy);
    const step = p.ground && Math.abs(p.vx) > 20 ? Math.sin(p.run / 7) : 0;
    ctx.fillStyle = C.ink;
    ctx.fillRect(-8, -4 + Math.max(0, step) * -3, 6, 4);
    ctx.fillRect(2, -4 + Math.max(0, -step) * -3, 6, 4);
    ctx.fillStyle = C.paper;
    ctx.beginPath();
    ctx.roundRect(-PW / 2, -PH, PW, PH - 3, 7);
    ctx.fill();
    ctx.fillStyle = C.plat;
    ctx.fillRect(-PW / 2, -PH + 15, PW, 4);
    ctx.fillStyle = C.ink;
    const ex = p.face * 3;
    ctx.fillRect(-5 + ex, -PH + 7, 3, 5);
    ctx.fillRect(3 + ex, -PH + 7, 3, 5);
    ctx.strokeStyle = C.paper;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-p.face * 3, -PH);
    ctx.lineTo(-p.face * 6, -PH - 7);
    ctx.stroke();
    ctx.fillStyle = C.top;
    ctx.beginPath();
    ctx.arc(-p.face * 6, -PH - 8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawBug = (b, t) => {
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h);
    if (b.dead) {
      ctx.globalAlpha = Math.max(0, 1 - b.dead * 2.5);
      ctx.scale(1.3, 0.3);
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    const leg = Math.sin(t * 18 + b.x) * 3;
    for (const lx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(lx, -6);
      ctx.lineTo(lx + leg, 0);
      ctx.stroke();
    }
    ctx.fillStyle = C.bug;
    ctx.beginPath();
    ctx.ellipse(0, -9, 13, 10, 0, Math.PI, 0);
    ctx.lineTo(13, -5);
    ctx.lineTo(-13, -5);
    ctx.fill();
    ctx.fillStyle = C.ink;
    const f = b.vx > 0 ? 3 : -3;
    ctx.fillRect(-5 + f, -14, 3, 4);
    ctx.fillRect(2 + f, -14, 3, 4);
    ctx.restore();
  };

  function draw() {
    const t = performance.now() / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    const far = (camX * scale * 0.2) % 160;
    ctx.fillStyle = "rgba(244,239,230,0.04)";
    for (let x = -far - 160; x < W + 160; x += 160) {
      ctx.beginPath();
      ctx.arc(x + 40, H * 0.28, 26, 0, Math.PI * 2);
      ctx.arc(x + 120, H * 0.5, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    const near = (camX * scale * 0.45) % 28;
    ctx.fillStyle = C.dot;
    for (let x = 14 - near; x < W; x += 28) for (let y = 14; y < H; y += 28) ctx.fillRect(x, y, 2, 2);

    const sx = shake > 0 ? (Math.random() - 0.5) * shake * 24 : 0;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, (sx - camX * scale) * dpr, 0);

    const c0 = Math.max(0, Math.floor(camX / T) - 1);
    const c1 = Math.min(lv.W - 1, Math.ceil((camX + viewW) / T) + 1);
    for (let cx = c0; cx <= c1; cx++) {
      for (let cy = 0; cy < ROWS; cy++) {
        const v = lv.g[cy][cx];
        if (!v) continue;
        const x = cx * T;
        const y = cy * T;
        if (v === 1) {
          ctx.fillStyle = C.ground;
          ctx.fillRect(x, y, T + 0.5, T + 0.5);
          ctx.fillStyle = C.groundDot;
          if ((cx + cy) % 2 === 0) ctx.fillRect(x + 10, y + 14, 3, 3);
          if (tileAt(cx, cy - 1) !== 1) {
            ctx.fillStyle = C.top;
            ctx.fillRect(x, y, T + 0.5, 4);
          }
          if (tileAt(cx - 1, cy) !== 1) {
            ctx.fillStyle = C.dot;
            ctx.fillRect(x, y, 2, T);
          }
        } else if (v === 2) {
          ctx.fillStyle = C.platDark;
          ctx.fillRect(x, y + 4, T + 0.5, 8);
          ctx.fillStyle = C.plat;
          ctx.fillRect(x, y, T + 0.5, 7);
        } else if (v === 3) {
          ctx.fillStyle = C.spike;
          ctx.beginPath();
          for (let i = 0; i < 3; i++) {
            ctx.moveTo(x + i * 11, y + T);
            ctx.lineTo(x + i * 11 + 5.5, y + 12);
            ctx.lineTo(x + i * 11 + 11, y + T);
          }
          ctx.fill();
        }
      }
    }

    for (const s of lv.springs) {
      const h = s.h * (1 - s.squash * 0.5);
      ctx.fillStyle = C.ink;
      ctx.fillRect(s.x + 2, s.y + s.h - 3, s.w - 4, 3);
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 4; i++) ctx.lineTo(s.x + (i % 2 ? 6 : s.w - 6), s.y + s.h - 3 - (h - 6) * (i / 4));
      ctx.stroke();
      ctx.fillStyle = C.plat;
      ctx.fillRect(s.x, s.y + s.h - h, s.w, 5);
    }

    for (const ch of lv.checks) {
      ctx.fillStyle = C.muted;
      ctx.fillRect(ch.x, ch.y - 64, 3, 64);
      ctx.fillStyle = ch.on ? C.top : C.dot;
      ctx.beginPath();
      ctx.moveTo(ch.x + 3, ch.y - 64);
      ctx.lineTo(ch.x + 24, ch.y - 56);
      ctx.lineTo(ch.x + 3, ch.y - 48);
      ctx.fill();
    }

    const gx = lv.goal.x;
    const gy = lv.goal.y;
    ctx.fillStyle = C.paper;
    ctx.fillRect(gx, gy - 150, 4, 150);
    ctx.fillStyle = C.top;
    ctx.beginPath();
    const wave = Math.sin(t * 4) * 4;
    ctx.moveTo(gx + 4, gy - 150);
    ctx.quadraticCurveTo(gx + 30, gy - 150 + wave, gx + 56, gy - 146);
    ctx.lineTo(gx + 56, gy - 118);
    ctx.quadraticCurveTo(gx + 30, gy - 122 + wave, gx + 4, gy - 118);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = "800 12px 'Inter Variable', 'Inter Fallback', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LIVE", gx + 30, gy - 133 + wave * 0.5);

    for (const c of lv.coins) {
      if (c.got) continue;
      const w = Math.abs(Math.cos(t * 3 + c.x * 0.05)) * 7 + 1;
      const bob = Math.sin(t * 2.5 + c.x) * 2;
      ctx.fillStyle = C.top;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y - 9 + bob);
      ctx.lineTo(c.x + w, c.y + bob);
      ctx.lineTo(c.x, c.y + 9 + bob);
      ctx.lineTo(c.x - w, c.y + bob);
      ctx.fill();
    }

    for (const b of lv.bugs) if (!b.dead || b.dead < 0.4) drawBug(b, t);
    drawPlayer();

    for (const pt of parts) {
      ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  const frame = (now) => {
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    raf = state === "over" && !parts.length ? 0 : requestAnimationFrame(frame);
  };

  const run = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const KEYS = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", " ": "jump", ArrowUp: "jump", w: "jump", W: "jump" };
  const press = (k, down) => {
    if (state !== "playing") return;
    if (k === "jump" && down && !keys.jump) jumpBuffer = 0.12;
    keys[k] = down;
  };
  const onKey = (e) => {
    const k = KEYS[e.key];
    if (!k || state !== "playing") return;
    e.preventDefault();
    if (e.repeat) return;
    press(k, e.type === "keydown");
  };
  const onBlur = () => {
    keys.left = keys.right = keys.jump = false;
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      onBlur();
    } else if (state !== "over" && state !== "idle") run();
  };

  addEventListener("keydown", onKey);
  addEventListener("keyup", onKey);
  addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVisibility);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return {
    start() {
      reset();
      state = "playing";
      hud();
      canvas.focus({ preventScroll: true });
      run();
    },
    press,
    destroy() {
      state = "over";
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("keydown", onKey);
      removeEventListener("keyup", onKey);
      removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
