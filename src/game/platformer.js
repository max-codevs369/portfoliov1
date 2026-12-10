const T = 32;
const ROWS = 12;
const PW = 22;
const PH = 28;
const VH = (ROWS * T) / 2;

const PAL = {
  k: "#0c0b0a",
  w: "#f4efe6",
  g: "#a9a297",
  G: "#5c564e",
  i: "#9b87ff",
  I: "#c9bdff",
  d: "#6f5fd0",
  l: "#dcf763",
  L: "#9fbf2a",
  p: "#f472b6",
  r: "#fda4af",
  b: "#3a2e26",
  B: "#271f1a",
  n: "#4a3b30",
};

const SPR = {
  idle: [
    "..kkk.......",
    "..klk.......",
    "..kkk.......",
    "...k........",
    "..kkkkkkkk..",
    ".kwwwwwwwwk.",
    ".kwkkkkkkwk.",
    ".kwkklkklwk.",
    ".kwkkkkkkwk.",
    ".kwwwwwwwgk.",
    "kkiiiiiiiikk",
    ".kwwwwwwwgk.",
    "..kwwwwwgk..",
    "..kkkkkkkk..",
    "..kk....kk..",
    "..kk....kk..",
  ],
  run1: [
    "..kkk.......",
    "..klk.......",
    "..kkk.......",
    "...k........",
    "..kkkkkkkk..",
    ".kwwwwwwwwk.",
    ".kwkkkkkkwk.",
    ".kwkklkklwk.",
    ".kwkkkkkkwk.",
    ".kwwwwwwwgk.",
    "kkiiiiiiiikk",
    ".kwwwwwwwgk.",
    "..kwwwwwgk..",
    "..kkkkkkkk..",
    ".kk.....kk..",
    "kk.......kk.",
  ],
  run2: [
    "............",
    "..kkk.......",
    "..klk.......",
    "..kkk.......",
    "..kkkkkkkk..",
    ".kwwwwwwwwk.",
    ".kwkkkkkkwk.",
    ".kwkklkklwk.",
    ".kwkkkkkkwk.",
    ".kwwwwwwwgk.",
    "kkiiiiiiiikk",
    ".kwwwwwwwgk.",
    "..kwwwwwgk..",
    "..kkkkkkkk..",
    "....kkkk....",
    "....kkkk....",
  ],
  jump: [
    "..kkk.......",
    "..klk.......",
    "..kkk.......",
    "...k........",
    "..kkkkkkkk..",
    ".kwwwwwwwwk.",
    ".kwkkkkkkwk.",
    ".kwkklkklwk.",
    ".kwkkkkkkwk.",
    "kkwwwwwwwgkk",
    "k.kiiiiiik.k",
    ".kwwwwwwwgk.",
    "..kwwwwwgk..",
    "..kkkkkkkk..",
    "...kk..kk...",
    "...k....k...",
  ],
  bug1: [
    "..k........k..",
    "...k......k...",
    "....kkkkkk....",
    "...kppppppk...",
    "..kpwkppwkpk..",
    "..kppppppppk..",
    ".kpprppprppk..",
    ".kppppppppppk.",
    "..kkkkkkkkkk..",
    "..k..k..k..k..",
  ],
  bug2: [
    "...k......k...",
    "...k......k...",
    "....kkkkkk....",
    "...kppppppk...",
    "..kpwkppwkpk..",
    "..kppppppppk..",
    ".kpprppprppk..",
    ".kppppppppppk.",
    "..kkkkkkkkkk..",
    ".k..k..k..k...",
  ],
  coin0: ["..kkkk..", ".kwlllk.", "kwllllLk", "kllkklLk", "kllkklLk", "kllllLLk", ".kLLLLk.", "..kkkk.."],
  coin1: ["...kk...", "..kwlk..", ".kwllLk.", ".klkkLk.", ".klkkLk.", ".kllLLk.", "..kLLk..", "...kk..."],
  coin2: ["...kk...", "...lk...", "...lk...", "...lk...", "...lk...", "...lk...", "...lk...", "...kk..."],
};

const FONT = {
  0: "111101101101111",
  1: "010110010010111",
  2: "111001111100111",
  3: "111001111001111",
  4: "101101111001001",
  5: "111100111001111",
  6: "111100111101111",
  7: "111001010010010",
  8: "111101111101111",
  9: "111101111001111",
  "+": "000010111010000",
  L: "100100100100111",
  I: "111010010010111",
  V: "101101101101010",
  E: "111100110100111",
  U: "101101101101111",
  P: "110101110100100",
  "!": "010010010000010",
};

function makeSprite(rows, flip = false) {
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  rows.forEach((row, y) => {
    for (let i = 0; i < w; i++) {
      const col = PAL[row[i]];
      if (!col) continue;
      x.fillStyle = col;
      x.fillRect(flip ? w - 1 - i : i, y, 1, 1);
    }
  });
  return c;
}

function makeTile(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  const px = (a, b, col, pw = 1, ph = 1) => {
    x.fillStyle = col;
    x.fillRect(a, b, pw, ph);
  };
  paint(px);
  return c;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildArt() {
  const art = {};
  for (const [k, rows] of Object.entries(SPR)) {
    art[k] = makeSprite(rows);
    art[`${k}L`] = makeSprite(rows, true);
  }
  const dirt = (px, seed) => {
    const r = rng(seed);
    px(0, 0, PAL.b, 16, 16);
    for (let n = 0; n < 7; n++) {
      const a = Math.floor(r() * 14);
      const b = Math.floor(r() * 14);
      px(a, b, PAL.B, 2, 1);
      px(a, b + 1, PAL.n, 1, 1);
    }
  };
  art.fill = [0, 1, 2].map((s) => makeTile(16, 16, (px) => dirt(px, s * 97 + 11)));
  art.top = [0, 1].map((s) =>
    makeTile(16, 16, (px) => {
      dirt(px, s * 53 + 7);
      px(0, 0, PAL.l, 16, 3);
      px(0, 3, PAL.L, 16, 2);
      for (let i = s; i < 16; i += 3) px(i, 5, PAL.L, 1, 1 + ((i * 7) % 2));
      for (let i = 1 + s; i < 16; i += 5) px(i, 0, PAL.I, 1, 1);
      px(0, 0, "#f0ff9a", 16, 1);
    })
  );
  art.plat = makeTile(16, 7, (px) => {
    px(0, 0, PAL.I, 16, 1);
    px(0, 1, PAL.i, 16, 3);
    px(0, 4, PAL.d, 16, 2);
    px(0, 6, PAL.k, 16, 1);
    px(3, 2, PAL.d, 1, 1);
    px(11, 2, PAL.d, 1, 1);
    px(15, 1, PAL.d, 1, 5);
  });
  art.spike = makeTile(16, 16, (px) => {
    for (let s = 0; s < 3; s++) {
      const ox = s * 5 + 1;
      for (let r = 0; r < 8; r++) {
        const half = Math.floor(r / 3);
        px(ox + 2 - half, 8 + r, PAL.p, half * 2 + 1, 1);
        px(ox + 2 - half, 8 + r, PAL.r, 1, 1);
      }
    }
    px(0, 15, PAL.k, 16, 1);
  });
  return art;
}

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

function buildCity() {
  const r = rng(42);
  const far = [];
  const near = [];
  for (let x = 0; x < 512; ) {
    const w = 10 + Math.floor(r() * 16);
    far.push({ x, w, h: 30 + Math.floor(r() * 40) });
    x += w + 2 + Math.floor(r() * 6);
  }
  for (let x = 0; x < 640; ) {
    const w = 18 + Math.floor(r() * 22);
    const h = 40 + Math.floor(r() * 60);
    const leds = [];
    for (let y = 6; y < h - 6; y += 6) for (let lx = 3; lx < w - 3; lx += 5) if (r() < 0.35) leds.push({ x: lx, y, c: r() < 0.6 ? PAL.l : PAL.i, ph: r() * 6 });
    near.push({ x, w, h, leds });
    x += w + 6 + Math.floor(r() * 18);
  }
  const stars = Array.from({ length: 70 }, () => ({ x: Math.floor(r() * 1024), y: Math.floor(r() * 110), b: r() }));
  return { far, near, stars };
}

let audio = null;
function beep(kind, muted) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    const o = audio.createOscillator();
    const v = audio.createGain();
    o.type = kind === "hurt" ? "sawtooth" : "square";
    const seq = {
      jump: [[0, 330], [0.08, 520]],
      coin: [[0, 988], [0.06, 1319]],
      stomp: [[0, 220], [0.06, 140]],
      spring: [[0, 260], [0.05, 520], [0.1, 880]],
      hurt: [[0, 300], [0.1, 120]],
      check: [[0, 523], [0.08, 659], [0.16, 784]],
      win: [[0, 523], [0.1, 659], [0.2, 784], [0.3, 1047]],
    }[kind];
    seq.forEach(([at, f]) => o.frequency.setValueAtTime(f, t + at));
    const end = seq[seq.length - 1][0] + 0.12;
    v.gain.setValueAtTime(0.05, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + end);
    o.connect(v).connect(audio.destination);
    o.start(t);
    o.stop(t + end);
  } catch {
    audio = null;
  }
}

export function createGame(canvas, { onHud, onEnd }) {
  const ctx = canvas.getContext("2d");
  const art = buildArt();
  const city = buildCity();
  let VW = 0;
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
  let flash = 0;
  let muted = false;
  const parts = [];
  const pops = [];
  const keys = { left: false, right: false, jump: false };
  let jumpBuffer = 0;
  let lastHud = "";

  const sfx = (k) => beep(k, muted);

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
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.5 + Math.random() * 0.3, age: 0, color, size: Math.random() < 0.5 ? 1 : 2 });
    }
  };

  const pop = (x, y, text, color = PAL.l) => pops.push({ x, y, text, color, age: 0 });

  const reset = () => {
    lv = buildLevel();
    spawn = { ...lv.start };
    p = { x: spawn.x, y: spawn.y, vx: 0, vy: 0, ground: true, coyote: 0, face: 1, sx: 1, sy: 1, inv: 0, run: 0, cut: false };
    camX = 0;
    time = 0;
    lives = 3;
    stomps = 0;
    got = 0;
    parts.length = 0;
    pops.length = 0;
    lastHud = "";
  };

  const resize = () => {
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (!W || !H) return;
    VW = Math.ceil((W / H) * VH);
    canvas.width = VW;
    canvas.height = VH;
    viewW = VW * 2;
    ctx.imageSmoothingEnabled = false;
    if (!p) reset();
    if (state !== "playing") draw();
  };

  const hurt = () => {
    if (p.inv > 0 || state !== "playing") return;
    lives -= 1;
    shake = 0.35;
    flash = 0.12;
    sfx("hurt");
    burst(p.x + PW / 2, p.y + PH / 2, PAL.w, 14, 220);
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
    if (win) sfx("win");
    const bonus = win ? lives * 100 + Math.max(0, 120 - Math.floor(time)) * 5 : 0;
    const score = got * 10 + stomps * 50 + bonus;
    setTimeout(() => {
      state = "over";
      onEnd({ win, score, coins: got, total: lv.coins.length, stomps, time: Math.floor(time), lives });
    }, win ? 1400 : 900);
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
            burst(p.x + PW / 2, p.y + PH, PAL.g, 5, 90);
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
        p.cut = true;
        p.coyote = 0;
        jumpBuffer = 0;
        p.sx = 0.75;
        p.sy = 1.3;
        p.ground = false;
        sfx("jump");
        burst(p.x + PW / 2, p.y + PH, PAL.g, 4, 70);
      }
      if (p.cut && !keys.jump && p.vy < -280) {
        p.vy = -280;
        p.cut = false;
      }
      if (p.vy >= 0) p.cut = false;
      p.vy = Math.min(900, p.vy + 2000 * dt);
      moveX(p.vx * dt);
      moveY(p.vy * dt);
      p.run += Math.abs(p.vx) * dt;
      p.inv = Math.max(0, p.inv - dt);

      for (const s of lv.springs) {
        s.squash = Math.max(0, s.squash - dt * 4);
        if (p.vy >= 0 && overlap(p, s.x, s.y, s.w, s.h)) {
          p.vy = -1120;
          p.cut = false;
          jumpBuffer = 0;
          p.ground = false;
          p.coyote = 0;
          s.squash = 1;
          p.sx = 0.7;
          p.sy = 1.4;
          sfx("spring");
          burst(s.x + s.w / 2, s.y, PAL.i, 8, 140);
        }
      }

      for (const c of lv.coins) {
        if (!c.got && overlap(p, c.x - 8, c.y - 8, 16, 16)) {
          c.got = true;
          got += 1;
          sfx("coin");
          burst(c.x, c.y, PAL.l, 6, 120);
          pop(c.x, c.y - 10, "+10");
        }
      }

      for (const ch of lv.checks) {
        if (!ch.on && p.x > ch.x) {
          ch.on = true;
          spawn = { x: ch.x, y: ch.y - PH };
          sfx("check");
          burst(ch.x + 4, ch.y - 60, PAL.l, 10, 140);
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
        burst(lv.goal.x, lv.goal.y - 80, PAL.l, 30, 260);
        burst(lv.goal.x, lv.goal.y - 80, PAL.i, 20, 220);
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
          p.cut = false;
          shake = 0.12;
          sfx("stomp");
          burst(b.x + b.w / 2, b.y + b.h / 2, PAL.p, 10, 180);
          pop(b.x + b.w / 2, b.y - 6, "+50", PAL.r);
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
    for (const o of pops) {
      o.age += dt;
      o.y -= 50 * dt;
    }
    for (let i = pops.length - 1; i >= 0; i--) if (pops[i].age > 0.8) pops.splice(i, 1);

    p.sx += (1 - p.sx) * Math.min(1, dt * 12);
    p.sy += (1 - p.sy) * Math.min(1, dt * 12);
    shake = Math.max(0, shake - dt);
    flash = Math.max(0, flash - dt);

    const target = Math.max(0, Math.min(lv.W * T - viewW, p.x - viewW * 0.38));
    camX += (target - camX) * Math.min(1, dt * 6);
    hud();
  };

  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };

  const text = (str, x, y, color, s = 1) => {
    const w = str.length * 4 * s - s;
    let cx = Math.round(x - w / 2);
    ctx.fillStyle = color;
    for (const ch of str) {
      const g = FONT[ch];
      if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") ctx.fillRect(cx + (i % 3) * s, Math.round(y) + Math.floor(i / 3) * s, s, s);
      cx += 4 * s;
    }
  };

  const drawSky = (t, cam) => {
    const bands = ["#0d0a1a", "#120e24", "#18122e", "#1f1838", "#271e44"];
    const bh = Math.ceil(VH / bands.length);
    bands.forEach((c, i) => {
      rect(0, i * bh, VW, bh, c);
      if (i) {
        ctx.fillStyle = bands[i - 1];
        for (let x = (i % 2); x < VW; x += 2) ctx.fillRect(x, i * bh, 1, 1);
        for (let x = 1 - (i % 2); x < VW; x += 4) ctx.fillRect(x, i * bh + 1, 1, 1);
      }
    });
    const so = Math.round(cam * 0.05);
    for (const s of city.stars) {
      const x = (((s.x - so) % 1024) + 1024) % 1024;
      if (x >= VW) continue;
      const tw = Math.sin(t * 2 + s.b * 20) > 0.6;
      rect(x, s.y, 1, 1, tw ? PAL.w : s.b > 0.5 ? "#8a82b8" : "#4c4570");
      if (tw && s.b > 0.85) {
        rect(x - 1, s.y, 3, 1, "#8a82b8");
        rect(x, s.y - 1, 1, 3, "#8a82b8");
      }
    }
    const mx = VW - 44;
    ctx.fillStyle = "#efe7d2";
    for (let y = -9; y <= 9; y++) {
      const hw = Math.floor(Math.sqrt(81 - y * y));
      ctx.fillRect(mx - hw, 34 + y, hw * 2, 1);
    }
    rect(mx - 4, 30, 3, 2, "#d6ccb2");
    rect(mx + 3, 37, 2, 2, "#d6ccb2");
    rect(mx - 2, 39, 2, 1, "#d6ccb2");

    const fo = Math.round(cam * 0.15);
    ctx.fillStyle = "#2a2148";
    for (const b of city.far) {
      for (let rep = -512; rep < VW + 512; rep += 512) {
        const x = b.x + rep - (fo % 512);
        if (x + b.w < 0 || x > VW) continue;
        ctx.fillRect(x, VH - 40 - b.h, b.w, b.h + 40);
      }
    }
    const no = Math.round(cam * 0.35);
    for (const b of city.near) {
      for (let rep = -640; rep < VW + 640; rep += 640) {
        const x = b.x + rep - (no % 640);
        if (x + b.w < 0 || x > VW) continue;
        const top = VH - 24 - b.h;
        rect(x, top, b.w, b.h + 24, "#1a1430");
        rect(x, top, b.w, 1, "#3a2f62");
        rect(x + b.w - 2, top, 2, b.h + 24, "#130f24");
        for (const l of b.leds) if (Math.sin(t * 1.5 + l.ph) > -0.3) rect(x + l.x, top + l.y, 2, 1, l.c);
      }
    }
  };

  const drawPlayer = (cam) => {
    if (p.inv > 0 && Math.floor(p.inv * 12) % 2 === 0) return;
    let k = "idle";
    if (!p.ground) k = "jump";
    else if (Math.abs(p.vx) > 20) k = Math.floor(p.run / 18) % 2 ? "run1" : "run2";
    const img = art[p.face < 0 ? `${k}L` : k];
    const w = Math.max(8, Math.round(12 * p.sx));
    const h = Math.max(10, Math.round(16 * p.sy));
    const cx = Math.round((p.x + PW / 2) / 2) - cam;
    const by = Math.round((p.y + PH) / 2);
    rect(cx - 5, by, 10, 1, "rgba(0,0,0,0.35)");
    ctx.drawImage(img, cx - Math.round(w / 2), by - h, w, h);
  };

  function draw() {
    if (!VW) return;
    const t = performance.now() / 1000;
    const sx = shake > 0 ? Math.round((Math.random() - 0.5) * shake * 14) : 0;
    const sy = shake > 0 ? Math.round((Math.random() - 0.5) * shake * 8) : 0;
    const cam = Math.round(camX / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawSky(t, cam);
    ctx.setTransform(1, 0, 0, 1, sx, sy);
    const camW = cam;

    const c0 = Math.max(0, Math.floor(camX / T) - 1);
    const c1 = Math.min(lv.W - 1, Math.ceil((camX + viewW) / T) + 1);
    for (let cx = c0; cx <= c1; cx++) {
      for (let cy = 0; cy < ROWS; cy++) {
        const v = lv.g[cy][cx];
        if (!v) continue;
        const x = cx * 16 - camW;
        const y = cy * 16;
        if (v === 1) {
          const top = tileAt(cx, cy - 1) !== 1;
          ctx.drawImage(top ? art.top[cx % 2] : art.fill[(cx * 7 + cy * 3) % 3], x, y);
          if (tileAt(cx - 1, cy) !== 1) rect(x, y, 1, 16, PAL.k);
          if (tileAt(cx + 1, cy) !== 1) rect(x + 15, y, 1, 16, PAL.B);
        } else if (v === 2) {
          ctx.drawImage(art.plat, x, y);
        } else if (v === 3) {
          ctx.drawImage(art.spike, x, y);
        }
      }
    }

    for (const s of lv.springs) {
      const x = Math.round(s.x / 2) - camW;
      const base = Math.round((s.y + s.h) / 2);
      const h = s.squash > 0.75 ? 4 : s.squash > 0.3 ? 11 : 7;
      rect(x + 1, base - 1, 10, 1, PAL.k);
      for (let i = 0; i < h - 2; i++) rect(x + (i % 2 ? 3 : 6), base - 2 - i, 3, 1, PAL.g);
      rect(x, base - h, 12, 2, PAL.i);
      rect(x, base - h, 12, 1, PAL.I);
    }

    for (const ch of lv.checks) {
      const x = Math.round(ch.x / 2) - camW;
      const y = Math.round(ch.y / 2);
      rect(x, y - 32, 1, 32, PAL.g);
      rect(x - 1, y - 33, 3, 2, PAL.w);
      const wv = ch.on ? Math.round(Math.sin(t * 6)) : 0;
      for (let i = 0; i < 9; i++) rect(x + 1 + i, y - 31 + (i > 4 ? wv : 0), 1, 6 - Math.floor(i / 2), ch.on ? PAL.l : PAL.G);
    }

    const gx = Math.round(lv.goal.x / 2) - camW;
    const gy = Math.round(lv.goal.y / 2);
    rect(gx, gy - 76, 2, 76, PAL.w);
    rect(gx - 1, gy - 79, 4, 4, PAL.l);
    rect(gx - 3, gy - 2, 8, 2, PAL.g);
    for (let i = 0; i < 30; i++) {
      const wv = Math.round(Math.sin(t * 5 - i * 0.3) * 1.5);
      rect(gx + 2 + i, gy - 74 + wv, 1, 15, i % 6 === 5 ? PAL.L : PAL.l);
    }
    text("LIVE", gx + 17, gy - 69 + Math.round(Math.sin(t * 5 - 4.5) * 1.5), PAL.k);

    for (const c of lv.coins) {
      if (c.got) continue;
      const f = Math.floor(t * 8 + c.x * 0.02) % 4;
      const img = art[["coin0", "coin1", "coin2", "coin1"][f]];
      const bob = Math.round(Math.sin(t * 3 + c.x) * 1.5);
      ctx.drawImage(img, Math.round(c.x / 2) - 4 - camW, Math.round(c.y / 2) - 4 + bob);
    }

    for (const b of lv.bugs) {
      if (b.dead && b.dead > 0.4) continue;
      const x = Math.round(b.x / 2) - camW;
      const y = Math.round(b.y / 2);
      const key = Math.floor(t * 8 + b.x) % 2 ? "bug1" : "bug2";
      const img = art[b.vx > 0 ? `${key}L` : key];
      if (b.dead) {
        ctx.globalAlpha = Math.floor(b.dead * 20) % 2 ? 0.4 : 1;
        ctx.drawImage(img, 0, 4, 14, 6, x, y + 6, 14, 4);
        ctx.globalAlpha = 1;
      } else ctx.drawImage(img, x, y);
    }

    drawPlayer(camW);

    for (const pt of parts) {
      if (pt.age / pt.life > 0.7 && Math.floor(pt.age * 30) % 2) continue;
      rect(Math.round(pt.x / 2) - camW, Math.round(pt.y / 2), pt.size, pt.size, pt.color);
    }
    for (const o of pops) {
      if (o.age > 0.55 && Math.floor(o.age * 20) % 2) continue;
      text(o.text, Math.round(o.x / 2) - camW + 1, Math.round(o.y / 2) + 1, PAL.k);
      text(o.text, Math.round(o.x / 2) - camW, Math.round(o.y / 2), o.color);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (state === "won") {
      text("LIVE!", VW / 2 + 1, VH / 2 - 21, PAL.k, 3);
      text("LIVE!", VW / 2, VH / 2 - 22, PAL.l, 3);
    }
    if (flash > 0) rect(0, 0, VW, VH, "rgba(244,114,182,0.25)");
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
      if (!muted) {
        try {
          audio ??= new AudioContext();
          audio.resume();
        } catch {
          audio = null;
        }
      }
      reset();
      state = "playing";
      hud();
      canvas.focus({ preventScroll: true });
      run();
    },
    press,
    mute(v) {
      muted = v;
    },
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
