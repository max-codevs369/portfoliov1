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
  coffee: ["..w..w..", ".w..w...", "kkkkkk..", "kbbbbkk.", "kwwwwk.k", "kwiwwk.k", "kwwwwkk.", ".kkkk..."],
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
  "!": "010010010000010",
  " ": "000000000000000",
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  F: "111100110100100",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  J: "001001001101010",
  K: "101101110101101",
  L: "100100100100111",
  M: "101111111101101",
  N: "110101101101101",
  O: "010101101101010",
  P: "110101110100100",
  Q: "010101101110011",
  R: "110101110101101",
  S: "011100010001110",
  T: "111010010010010",
  U: "101101101101111",
  V: "101101101101010",
  W: "101101111111101",
  X: "101101010101101",
  Y: "101101010010010",
  Z: "111001010100111",
};

const blank = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

function makeSprite(rows, flip = false, tint = null) {
  const h = rows.length;
  const w = rows[0].length;
  const c = blank(w, h);
  const x = c.getContext("2d");
  rows.forEach((row, y) => {
    for (let i = 0; i < w; i++) {
      const col = PAL[row[i]];
      if (!col) continue;
      x.fillStyle = tint && row[i] !== "k" ? tint : col;
      x.fillRect(flip ? w - 1 - i : i, y, 1, 1);
    }
  });
  return c;
}

function makeTile(w, h, paint) {
  const c = blank(w, h);
  const x = c.getContext("2d");
  paint((a, b, col, pw = 1, ph = 1) => {
    x.fillStyle = col;
    x.fillRect(a, b, pw, ph);
  });
  return c;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const HERO = ["idle", "run1", "run2", "jump"];

function buildArt() {
  const art = {};
  for (const [k, rows] of Object.entries(SPR)) {
    art[k] = makeSprite(rows);
    art[`${k}L`] = makeSprite(rows, true);
  }
  for (const k of HERO) {
    art[`${k}G`] = makeSprite(SPR[k], false, PAL.l);
    art[`${k}GL`] = makeSprite(SPR[k], true, PAL.l);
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
  art.mover = makeTile(16, 7, (px) => {
    px(0, 0, "#f0ff9a", 16, 1);
    px(0, 1, PAL.l, 16, 3);
    px(0, 4, PAL.L, 16, 2);
    px(0, 6, PAL.k, 16, 1);
    for (let i = 2; i < 16; i += 6) px(i, 2, PAL.k, 2, 1);
  });
  art.crumble = makeTile(16, 7, (px) => {
    px(0, 0, PAL.r, 16, 1);
    px(0, 1, PAL.p, 16, 3);
    px(0, 4, "#b8457f", 16, 2);
    px(0, 6, PAL.k, 16, 1);
    px(4, 1, PAL.k, 1, 2);
    px(5, 3, PAL.k, 1, 2);
    px(11, 1, PAL.k, 1, 3);
    px(10, 4, PAL.k, 1, 1);
    px(15, 1, "#b8457f", 1, 5);
  });
  art.bugW = makeSprite(SPR.bug1, false, PAL.w);
  art.bugWL = makeSprite(SPR.bug1, true, PAL.w);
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

function makeLevel(W, name, design) {
  const g = Array.from({ length: ROWS }, () => new Uint8Array(W));
  const lv = { W, name, g, coins: [], bugs: [], springs: [], checks: [], movers: [], items: [], goal: null, boss: null, start: { x: 2 * T, y: 10 * T - PH } };
  const fill = (x0, x1, y0, y1, v) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) g[y][x] = v;
  };
  design({
    ground: (x0, x1, h = 2) => fill(x0, x1, ROWS - h, ROWS - 1, 1),
    plat: (x0, x1, y) => fill(x0, x1, y, y, 2),
    spikes: (x0, x1, y) => fill(x0, x1, y, y, 3),
    coin: (x0, x1, y) => {
      for (let x = x0; x <= x1; x++) lv.coins.push({ x: x * T + T / 2, y: y * T + T / 2, got: false });
    },
    bug: (x, top) => lv.bugs.push({ x: x * T + 3, y: top * T - 20, w: 26, h: 20, vx: -50, dead: 0 }),
    fly: (x, row, range = 56, amp = 18) =>
      lv.bugs.push({ fly: true, bx: x * T, by: row * T, x: x * T, y: row * T, w: 26, h: 20, vx: -1, dead: 0, range, amp, ph: lv.bugs.length * 1.7 }),
    spring: (x, top) => lv.springs.push({ x: x * T + 4, y: top * T - 14, w: 24, h: 14, squash: 0 }),
    check: (x, top) => lv.checks.push({ x: x * T + 8, y: top * T, on: false }),
    coffee: (x, row) => lv.items.push({ x: x * T + 8, y: row * T + 8, w: 16, h: 16, got: false }),
    mover: (x, row, w, ax, ay, sp, ph = 0) => {
      const m = { bx: x * T, by: row * T, w: w * T, h: 14, ax, ay, sp, ph, dx: 0, dy: 0 };
      m.x = m.bx + Math.sin(ph) * ax;
      m.y = m.by + Math.sin(ph) * ay;
      lv.movers.push(m);
    },
    crumble: (x, row, w = 1) => lv.movers.push({ bx: x * T, by: row * T, x: x * T, y: row * T, w: w * T, h: 14, dx: 0, dy: 0, cr: { t: 0, vy: 0 } }),
    boss: (x0, x1) => {
      const gy = (ROWS - 2) * T - 40;
      lv.boss = { minX: x0 * T, maxX: (x1 + 1) * T, x: (x1 - 2) * T, y: gy, gy, w: 56, h: 40, hp: 3, vx: -80, vy: 0, inv: 0, hop: 1.2, awake: false, dead: 0, gone: false };
    },
    goal: (x) => (lv.goal = { x: x * T, y: 10 * T }),
  });
  return lv;
}

const STAGES = [
  {
    name: "STAGING",
    tempo: 0.12,
    key: 0,
    build: () =>
      makeLevel(124, "STAGING", (L) => {
        L.ground(0, 18);
        L.coin(5, 7, 9);
        L.plat(10, 13, 7);
        L.coin(10, 13, 6);
        L.bug(15, 10);

        L.ground(22, 41);
        L.ground(29, 32, 4);
        L.coin(29, 32, 7);
        L.coffee(30, 4);
        L.bug(25, 10);
        L.bug(36, 10);
        L.spikes(39, 39, 9);

        L.plat(42, 44, 7);
        L.coin(42, 44, 6);
        L.coin(45, 45, 8);

        L.ground(46, 62);
        L.spring(50, 10);
        L.plat(52, 57, 3);
        L.coin(52, 57, 2);
        L.bug(56, 10);
        L.check(59, 10);

        L.mover(63, 8, 2, 40, 0, 1.4);
        L.coin(64, 67, 6);

        L.ground(69, 88);
        L.coin(73, 76, 7);
        L.bug(74, 10);
        L.fly(78, 6);
        L.bug(80, 10);
        L.ground(83, 84, 3);
        L.ground(85, 86, 4);
        L.ground(87, 88, 5);
        L.coin(87, 88, 5);

        L.mover(89, 7, 2, 0, 36, 1.6);
        L.ground(93, 123);
        L.spikes(99, 102, 9);
        L.plat(98, 103, 7);
        L.coin(98, 103, 6);
        L.bug(106, 10);
        L.ground(110, 111, 3);
        L.ground(112, 113, 4);
        L.coin(114, 116, 9);
        L.check(95, 10);
        L.goal(118);
      }),
  },
  {
    name: "PRODUKSI",
    tempo: 0.105,
    key: 2,
    build: () =>
      makeLevel(150, "PRODUKSI", (L) => {
        L.ground(0, 14);
        L.coin(4, 6, 9);
        L.bug(10, 10);

        L.mover(15, 8, 3, 48, 0, 1.4);
        L.coin(16, 18, 7);

        L.ground(20, 41);
        L.fly(24, 7);
        L.coin(26, 30, 9);
        L.spring(31, 10);
        L.plat(33, 37, 3);
        L.coin(33, 37, 2);
        L.spikes(36, 38, 9);
        L.check(40, 10);

        L.mover(43, 7, 2, 0, 40, 1.6);
        L.mover(47, 6, 2, 0, 40, 1.6, Math.PI);
        L.coin(43, 48, 4);

        L.ground(50, 70);
        L.coffee(52, 7);
        L.bug(54, 10);
        L.fly(57, 6);
        L.bug(60, 10);
        L.bug(63, 10);
        L.ground(64, 65, 4);
        L.coin(64, 65, 7);
        L.ground(66, 67, 5);
        L.coin(66, 67, 6);

        L.plat(73, 74, 7);
        L.mover(77, 6, 2, 40, 0, 2);
        L.coin(72, 79, 5);

        L.ground(81, 104);
        L.spikes(85, 88, 9);
        L.plat(84, 89, 6);
        L.coin(84, 89, 5);
        L.fly(92, 6);
        L.bug(94, 10);
        L.fly(96, 7);
        L.check(99, 10);
        L.ground(101, 102, 4);
        L.ground(103, 104, 5);

        L.mover(106, 7, 3, 56, 0, 1.2);
        L.mover(111, 5, 2, 0, 44, 1.8);
        L.coin(106, 112, 4);

        L.ground(115, 149);
        L.coin(118, 122, 9);
        L.bug(120, 10);
        L.fly(124, 6);
        L.bug(126, 10);
        L.fly(130, 7);
        L.spikes(133, 134, 9);
        L.spring(137, 10);
        L.plat(139, 143, 3);
        L.coin(139, 143, 2);
        L.goal(145);
      }),
  },
  {
    name: "HOTFIX",
    tempo: 0.095,
    key: 5,
    build: () =>
      makeLevel(116, "HOTFIX", (L) => {
        L.ground(0, 12);
        L.coin(4, 7, 9);
        L.bug(9, 10);

        L.crumble(14, 8);
        L.crumble(17, 7);
        L.crumble(20, 8);
        L.coin(14, 20, 6);

        L.ground(23, 38);
        L.fly(27, 7);
        L.spring(30, 10);
        L.plat(32, 36, 3);
        L.coin(32, 36, 2);
        L.bug(35, 10);
        L.check(37, 10);

        L.mover(41, 8, 2, 0, 44, 1.7);
        L.crumble(45, 6, 2);
        L.mover(49, 7, 2, 44, 0, 1.6);
        L.coin(41, 52, 4);

        L.ground(54, 74);
        L.coffee(56, 6);
        L.bug(58, 10);
        L.fly(61, 7);
        L.bug(64, 10);
        L.spikes(66, 68, 9);
        L.plat(65, 69, 7);
        L.coin(65, 69, 6);
        L.ground(71, 72, 4);
        L.ground(73, 74, 5);
        L.check(70, 10);

        L.crumble(76, 6);
        L.crumble(79, 7);
        L.mover(82, 6, 2, 0, 36, 2);
        L.crumble(86, 7);
        L.coin(76, 87, 4);

        L.ground(89, 115);
        L.ground(89, 90, 3);
        L.check(92, 10);
        L.boss(94, 109);
        L.coin(97, 106, 5);
        L.goal(111);
      }),
  },
];

function bakeLevel(lv, art) {
  const c = blank(lv.W * 16, VH);
  const x = c.getContext("2d");
  const at = (cx, cy) => (cx < 0 || cx >= lv.W || cy < 0 || cy >= ROWS ? 0 : lv.g[cy][cx]);
  for (let cx = 0; cx < lv.W; cx++) {
    for (let cy = 0; cy < ROWS; cy++) {
      const v = lv.g[cy][cx];
      if (!v) continue;
      const px = cx * 16;
      const py = cy * 16;
      if (v === 1) {
        x.drawImage(at(cx, cy - 1) !== 1 ? art.top[cx % 2] : art.fill[(cx * 7 + cy * 3) % 3], px, py);
        x.fillStyle = PAL.k;
        if (at(cx - 1, cy) !== 1) x.fillRect(px, py, 1, 16);
        x.fillStyle = PAL.B;
        if (at(cx + 1, cy) !== 1) x.fillRect(px + 15, py, 1, 16);
      } else if (v === 2) x.drawImage(art.plat, px, py);
      else if (v === 3) x.drawImage(art.spike, px, py);
    }
  }
  return c;
}

function bakeCity() {
  const r = rng(42);
  const far = blank(512, VH);
  const fx = far.getContext("2d");
  fx.fillStyle = "#2a2148";
  for (let x = 0; x < 512; ) {
    const w = 10 + Math.floor(r() * 16);
    const h = 30 + Math.floor(r() * 40);
    fx.fillRect(x, VH - 40 - h, w, h + 40);
    x += w + 2 + Math.floor(r() * 6);
  }
  const blocks = [];
  for (let x = 0; x < 640; ) {
    const w = 18 + Math.floor(r() * 22);
    const h = 40 + Math.floor(r() * 60);
    const leds = [];
    for (let y = 6; y < h - 6; y += 6) for (let lx = 3; lx < w - 3; lx += 5) if (r() < 0.35) leds.push({ x: lx, y, c: r() < 0.6 ? PAL.l : PAL.i, ph: r() * 6 });
    blocks.push({ x, w, h, leds });
    x += w + 6 + Math.floor(r() * 18);
  }
  const near = [0, 1.7].map((t) => {
    const c = blank(640, VH);
    const x = c.getContext("2d");
    for (const b of blocks) {
      const top = VH - 24 - b.h;
      x.fillStyle = "#1a1430";
      x.fillRect(b.x, top, b.w, b.h + 24);
      x.fillStyle = "#3a2f62";
      x.fillRect(b.x, top, b.w, 1);
      x.fillStyle = "#130f24";
      x.fillRect(b.x + b.w - 2, top, 2, b.h + 24);
      for (const l of b.leds) {
        if (Math.sin(t * 1.5 + l.ph) <= -0.3) continue;
        x.fillStyle = l.c;
        x.fillRect(b.x + l.x, top + l.y, 2, 1);
      }
    }
    return c;
  });
  const stars = blank(1024, 112);
  const sx = stars.getContext("2d");
  const twinkle = [];
  for (let i = 0; i < 70; i++) {
    const s = { x: Math.floor(r() * 1024), y: Math.floor(r() * 110), b: r() };
    if (s.b > 0.72) twinkle.push(s);
    sx.fillStyle = s.b > 0.5 ? "#8a82b8" : "#4c4570";
    sx.fillRect(s.x, s.y, 1, 1);
  }
  return { far, near, stars, twinkle };
}

function bakeSky(VW) {
  const c = blank(VW, VH);
  const x = c.getContext("2d");
  const bands = ["#0d0a1a", "#120e24", "#18122e", "#1f1838", "#271e44"];
  const bh = Math.ceil(VH / bands.length);
  bands.forEach((col, i) => {
    x.fillStyle = col;
    x.fillRect(0, i * bh, VW, bh);
    if (!i) return;
    x.fillStyle = bands[i - 1];
    for (let px = i % 2; px < VW; px += 2) x.fillRect(px, i * bh, 1, 1);
    for (let px = 1 - (i % 2); px < VW; px += 4) x.fillRect(px, i * bh + 1, 1, 1);
  });
  const mx = VW - 44;
  x.fillStyle = "#efe7d2";
  for (let y = -9; y <= 9; y++) {
    const hw = Math.floor(Math.sqrt(81 - y * y));
    x.fillRect(mx - hw, 34 + y, hw * 2, 1);
  }
  x.fillStyle = "#d6ccb2";
  x.fillRect(mx - 4, 30, 3, 2);
  x.fillRect(mx + 3, 37, 2, 2);
  x.fillRect(mx - 2, 39, 2, 1);
  return c;
}

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
const LEAD = [69, 0, 72, 0, 76, 0, 72, 76, 74, 0, 77, 0, 81, 0, 77, 0, 72, 0, 76, 0, 79, 0, 76, 79, 71, 0, 74, 0, 79, 0, 74, 0];
const BASS = [45, 0, 57, 0, 45, 0, 57, 0, 50, 0, 62, 0, 50, 0, 62, 0, 48, 0, 60, 0, 48, 0, 60, 0, 43, 0, 55, 0, 43, 0, 55, 0];

let audio = null;
const ensureAudio = () => {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
  } catch {
    audio = null;
  }
  return audio;
};

function tone(type, freq, at, dur, gain) {
  const o = audio.createOscillator();
  const v = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  v.gain.setValueAtTime(gain, at);
  v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(v).connect(audio.destination);
  o.start(at);
  o.stop(at + dur + 0.02);
}

const SFX = {
  jump: [[0, 330], [0.08, 520]],
  air: [[0, 440], [0.05, 660], [0.1, 880]],
  coin: [[0, 988], [0.06, 1319]],
  stomp: [[0, 220], [0.06, 140]],
  spring: [[0, 260], [0.05, 520], [0.1, 880]],
  hurt: [[0, 300], [0.1, 120]],
  check: [[0, 523], [0.08, 659], [0.16, 784]],
  power: [[0, 523], [0.06, 784], [0.12, 1047], [0.18, 1568]],
  win: [[0, 523], [0.1, 659], [0.2, 784], [0.3, 1047]],
  crack: [[0, 180], [0.04, 120], [0.08, 90]],
  boss: [[0, 196], [0.12, 165], [0.24, 147], [0.36, 110]],
  hit: [[0, 660], [0.04, 330], [0.08, 880], [0.12, 220]],
};

function beep(kind) {
  if (!audio) return;
  try {
    const t = audio.currentTime;
    const o = audio.createOscillator();
    const v = audio.createGain();
    o.type = kind === "hurt" ? "sawtooth" : "square";
    const seq = SFX[kind];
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

let coarse = null;
const buzz = (ms) => {
  try {
    coarse ??= matchMedia("(pointer: coarse)").matches;
    if (coarse) navigator.vibrate?.(ms);
  } catch {
    return;
  }
};

const WORDS = {
  stages: ["STAGING", "PRODUKSI", "HOTFIX"],
  stage: "STAGE",
  clear: "BERES!",
  fixed: "FIXED!",
  gate: "GERBANG LIVE TERBUKA",
  boss: "BOSS",
  bossName: "BUG PRODUKSI",
  bugDown: "BUG BERES",
  coffee: "KOPI!",
  save: "SIMPAN",
  win: "LIVE!",
  score: "SKOR",
};

export function createGame(canvas, { onHud, onEnd, onPause = () => {}, words = {} }) {
  const TX = { ...WORDS, ...words };
  const ctx = canvas.getContext("2d", { alpha: false });
  const art = buildArt();
  const city = bakeCity();
  const totalCoins = STAGES.reduce((n, s) => n + s.build().coins.length, 0);
  const glyphs = new Map();
  let sky = null;
  let levelImg = null;
  let VW = 0;
  let viewW = 0;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let state = "idle";
  let stage = 0;
  let lv = null;
  let p = null;
  let camX = 0;
  let camT = 0;
  let time = 0;
  let lives = 3;
  let stomps = 0;
  let got = 0;
  let gotAll = 0;
  let score = 0;
  let bestCombo = 0;
  let spawn = null;
  let shake = 0;
  let flash = 0;
  let freeze = 0;
  let muted = false;
  let banner = null;
  let fresh = false;
  let jumpBuffer = 0;
  let lastHud = "";
  let stageTimer = 0;
  let endTimer = 0;
  let music = 0;
  let nextNote = 0;
  let step = 0;
  let visible = true;
  const parts = [];
  const pops = [];
  const trail = [];
  const keys = { left: false, right: false, jump: false };

  const sfx = (k) => !muted && beep(k);

  const hud = () => {
    const h = { coins: got, total: lv.coins.length, lives, time: Math.floor(time), score, stage: stage + 1, stages: STAGES.length, power: p.power > 0 };
    const k = `${h.coins}|${h.lives}|${h.time}|${h.score}|${h.stage}|${h.power}`;
    if (k !== lastHud) {
      lastHud = k;
      onHud(h);
    }
  };

  const tileAt = (cx, cy) => (cx < 0 || cx >= lv.W || cy < 0 || cy >= ROWS ? 0 : lv.g[cy][cx]);

  const burst = (x, y, color, n = 8, speed = 160) => {
    n = Math.min(n, 180 - parts.length);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.5 + Math.random() * 0.3, age: 0, color, size: Math.random() < 0.5 ? 1 : 2 });
    }
  };

  const pop = (x, y, text, color = PAL.l) => pops.push({ x, y, text, color, age: 0 });

  const stopMusic = () => {
    clearInterval(music);
    music = 0;
  };

  const playMusic = () => {
    if (music || muted || !audio || state !== "playing") return;
    nextNote = audio.currentTime + 0.05;
    const { tempo, key } = STAGES[stage];
    const tick = () => {
      if (!audio || muted) return stopMusic();
      while (nextNote < audio.currentTime + 0.2) {
        const i = step % LEAD.length;
        if (LEAD[i]) tone("square", midi(LEAD[i] + key), nextNote, tempo * 0.9, 0.018);
        if (BASS[i]) tone("triangle", midi(BASS[i] + key), nextNote, tempo * 0.95, 0.05);
        nextNote += tempo;
        step++;
      }
    };
    tick();
    music = setInterval(tick, 80);
  };

  const newPlayer = () => ({ x: spawn.x, y: spawn.y, vx: 0, vy: 0, ground: true, coyote: 0, face: 1, sx: 1, sy: 1, inv: 0, run: 0, cut: false, air: true, combo: 0, power: 0, mover: null, ghost: 0 });

  const loadStage = (n) => {
    stage = n;
    lv = STAGES[n].build();
    levelImg = bakeLevel(lv, art);
    spawn = { ...lv.start };
    p = newPlayer();
    camX = camT = 0;
    got = 0;
    parts.length = 0;
    pops.length = 0;
    trail.length = 0;
    lastHud = "";
    banner = { text: TX.stages[n] ?? lv.name, sub: `${TX.stage} ${n + 1}`, age: 0 };
  };

  const reset = () => {
    clearTimeout(stageTimer);
    clearTimeout(endTimer);
    time = 0;
    lives = 3;
    stomps = 0;
    gotAll = 0;
    score = 0;
    bestCombo = 0;
    loadStage(0);
  };

  const resize = () => {
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (!W || !H) return;
    const nextVW = Math.ceil((W / H) * VH);
    if (nextVW !== VW) {
      VW = nextVW;
      canvas.width = VW;
      canvas.height = VH;
      viewW = VW * 2;
      ctx.imageSmoothingEnabled = false;
      sky = bakeSky(VW);
    }
    if (!p) reset();
    if (!raf) draw();
  };

  const finish = (win) => {
    state = win ? "won" : "lost";
    keys.left = keys.right = keys.jump = false;
    stopMusic();
    if (win) {
      sfx("win");
      score += lives * 150 + Math.max(0, 360 - Math.floor(time)) * 5;
    }
    endTimer = setTimeout(() => {
      state = "over";
      onEnd({ win, score, coins: gotAll, total: totalCoins, stomps, time: Math.floor(time), lives, stage: stage + 1, combo: bestCombo });
    }, win ? 1600 : 900);
  };

  const hurt = () => {
    if (p.inv > 0 || state !== "playing") return;
    lives -= 1;
    shake = 0.35;
    flash = 0.12;
    freeze = 0.08;
    sfx("hurt");
    buzz(90);
    burst(p.x + PW / 2, p.y + PH / 2, PAL.w, 14, 220);
    if (lives <= 0) {
      finish(false);
      return;
    }
    Object.assign(p, { x: spawn.x, y: spawn.y, vx: 0, vy: 0, inv: 1.4, power: 0, combo: 0, mover: null });
    camX = camT = Math.max(0, Math.min(lv.W * T - viewW, p.x - viewW * 0.38));
  };

  const reachGoal = () => {
    p.vx = 0;
    burst(lv.goal.x, lv.goal.y - 80, PAL.l, 30, 260);
    burst(lv.goal.x, lv.goal.y - 80, PAL.i, 20, 220);
    if (stage >= STAGES.length - 1) return finish(true);
    state = "clear";
    keys.left = keys.right = keys.jump = false;
    score += 500;
    stopMusic();
    sfx("win");
    buzz(60);
    banner = { text: `${TX.stage} ${stage + 1} ${TX.clear}`, sub: "+500", age: 0 };
    stageTimer = setTimeout(() => {
      loadStage(stage + 1);
      state = "playing";
      hud();
      playMusic();
      if (!visible || document.hidden) pause();
    }, 2000);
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

  const land = () => {
    if (p.vy > 380) {
      p.sx = 1.25;
      p.sy = 0.75;
      burst(p.x + PW / 2, p.y + PH, PAL.g, 5, 90);
    }
    p.vy = 0;
    p.ground = true;
  };

  const moveY = (dy) => {
    const prevBottom = p.y + PH;
    p.y += dy;
    const x0 = Math.floor(p.x / T);
    const x1 = Math.floor((p.x + PW - 0.01) / T);
    p.ground = false;
    if (dy > 0) {
      const cy = Math.floor((p.y + PH) / T);
      for (let cx = x0; cx <= x1; cx++) {
        const t = tileAt(cx, cy);
        if (t === 1 || (t === 2 && prevBottom <= cy * T + 0.5)) {
          p.y = cy * T - PH;
          land();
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
    return prevBottom;
  };

  const solidAt = (x, y) => {
    const x1 = Math.floor((x + PW - 0.01) / T);
    const y1 = Math.floor((y + PH - 0.01) / T);
    for (let cx = Math.floor(x / T); cx <= x1; cx++) for (let cy = Math.floor(y / T); cy <= y1; cy++) if (tileAt(cx, cy) === 1) return true;
    return false;
  };

  const unstick = () => {
    if (!solidAt(p.x, p.y)) return;
    for (let r = 2; r <= T * 2; r += 2)
      for (const [ox, oy] of [[0, -r], [-r, 0], [r, 0], [0, r]])
        if (!solidAt(p.x + ox, p.y + oy)) {
          p.x += ox;
          p.y += oy;
          if (oy) p.vy = 0;
          p.mover = null;
          return;
        }
  };

  const overlap = (a, bx, by, bw, bh) => a.x < bx + bw && a.x + PW > bx && a.y < by + bh && a.y + PH > by;

  const stomp = (b, bounce) => {
    b.dead = 0.001;
    stomps += 1;
    p.combo += 1;
    bestCombo = Math.max(bestCombo, p.combo);
    const gain = 50 * p.combo;
    score += gain;
    if (bounce) {
      p.vy = keys.jump ? -640 : -470;
      p.cut = false;
      p.air = true;
    }
    shake = 0.12;
    freeze = 0.05;
    sfx("stomp");
    buzz(25);
    burst(b.x + b.w / 2, b.y + b.h / 2, PAL.p, 10, 180);
    pop(b.x + b.w / 2, b.y - 6, p.combo > 1 ? `+${gain} X${p.combo}` : `+${gain}`, p.combo > 1 ? PAL.l : PAL.r);
  };

  const hitBoss = (bo) => {
    bo.hp -= 1;
    bo.inv = 0.9;
    p.vy = keys.jump ? -760 : -620;
    p.cut = false;
    p.air = true;
    freeze = 0.09;
    shake = 0.3;
    flash = 0.06;
    score += 300;
    stomps += 1;
    sfx("hit");
    buzz(60);
    burst(bo.x + bo.w / 2, bo.y + 8, PAL.p, 18, 240);
    if (bo.hp > 0) {
      pop(bo.x + bo.w / 2, bo.y - 12, "+300", PAL.l);
      bo.vx = (p.x < bo.x ? 1 : -1) * Math.abs(bo.vx);
      lv.bugs.push({ x: bo.x + bo.w / 2 - 13, y: bo.gy + bo.h - 20, w: 26, h: 20, vx: p.x < bo.x ? 70 : -70, dead: 0 });
      return;
    }
    bo.dead = 0.001;
    score += 1000;
    freeze = 0.3;
    shake = 0.7;
    flash = 0.16;
    burst(bo.x + bo.w / 2, bo.y + 20, PAL.l, 40, 320);
    burst(bo.x + bo.w / 2, bo.y + 20, PAL.p, 30, 260);
    pop(bo.x + bo.w / 2, bo.y - 16, `${TX.bugDown} +1000`, PAL.l);
    banner = { text: TX.fixed, sub: TX.gate, age: 0 };
    sfx("win");
    buzz(120);
  };

  const updateBoss = (dt) => {
    const bo = lv.boss;
    if (bo.dead) {
      bo.dead += dt;
      if (bo.dead > 1.2) bo.gone = true;
      return;
    }
    if (!bo.awake) {
      if (state !== "playing" || p.x < bo.minX + T) return;
      bo.awake = true;
      banner = { text: TX.boss, sub: TX.bossName, age: 0 };
      shake = 0.35;
      sfx("boss");
      buzz(80);
    }
    bo.inv = Math.max(0, bo.inv - dt);
    const fury = 4 - bo.hp;
    bo.hop -= dt;
    if (!bo.vy && bo.y >= bo.gy && bo.hop <= 0) {
      bo.vy = -440 - fury * 70;
      bo.vx = (p.x + PW / 2 < bo.x + bo.w / 2 ? -1 : 1) * (80 + fury * 45);
      bo.hop = 1.9 - fury * 0.35;
    }
    if (bo.vy || bo.y < bo.gy) {
      bo.vy += 2000 * dt;
      bo.y += bo.vy * dt;
      if (bo.y >= bo.gy) {
        if (bo.vy > 300) {
          shake = Math.max(shake, 0.18);
          burst(bo.x + bo.w / 2, bo.gy + bo.h, PAL.g, 10, 150);
          buzz(30);
        }
        bo.y = bo.gy;
        bo.vy = 0;
      }
    }
    bo.x += bo.vx * dt * (bo.vy ? 1.4 : 0.6);
    if (bo.x < bo.minX) {
      bo.x = bo.minX;
      bo.vx = Math.abs(bo.vx);
    } else if (bo.x + bo.w > bo.maxX) {
      bo.x = bo.maxX - bo.w;
      bo.vx = -Math.abs(bo.vx);
    }
    if (state !== "playing" || bo.inv > 0 || !overlap(p, bo.x + 4, bo.y + 6, bo.w - 8, bo.h - 6)) return;
    if (p.power > 0 || (p.vy > 0 && p.y + PH - p.vy * dt <= bo.y + 20)) hitBoss(bo);
    else hurt();
  };

  const updatePlayer = (dt) => {
    time += dt;
    const fast = p.power > 0;
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) {
      p.vx += dir * (p.ground ? 2600 : 1700) * dt;
      p.face = dir;
    } else {
      p.vx *= Math.pow(p.ground ? 0.0008 : 0.15, dt);
    }
    const maxV = fast ? 330 : 240;
    p.vx = Math.max(-maxV, Math.min(maxV, p.vx));
    p.coyote = p.ground ? 0.1 : p.coyote - dt;
    jumpBuffer -= dt;
    if (jumpBuffer > 0 && p.coyote > 0) {
      p.vy = fast ? -760 : -700;
      p.cut = true;
      p.coyote = 0;
      jumpBuffer = 0;
      p.sx = 0.75;
      p.sy = 1.3;
      p.ground = false;
      p.mover = null;
      sfx("jump");
      burst(p.x + PW / 2, p.y + PH, PAL.g, 4, 70);
    } else if (fresh && p.air && !p.ground && p.coyote <= 0) {
      p.vy = -620;
      p.cut = true;
      p.air = false;
      jumpBuffer = 0;
      p.sx = 0.8;
      p.sy = 1.25;
      sfx("air");
      burst(p.x + PW / 2, p.y + PH, PAL.I, 10, 110);
    }
    fresh = false;
    if (p.cut && !keys.jump && p.vy < -280) {
      p.vy = -280;
      p.cut = false;
    }
    if (p.vy >= 0) p.cut = false;
    p.vy = Math.min(900, p.vy + 2000 * dt);

    if (p.mover) {
      moveX(p.mover.dx);
      moveY(p.mover.dy);
    }
    moveX(p.vx * dt);
    const prevBottom = moveY(p.vy * dt);
    p.mover = null;
    if (p.vy >= 0) {
      for (const m of lv.movers) {
        if (p.x + PW <= m.x + 2 || p.x >= m.x + m.w - 2) continue;
        if (m.cr && m.cr.t > 0.45) continue;
        if (prevBottom <= m.y + 2 + Math.abs(m.dy) && p.y + PH >= m.y) {
          p.y = m.y - PH;
          land();
          p.mover = m;
          if (m.cr && !m.cr.t) {
            m.cr.t = 0.001;
            sfx("crack");
          }
          break;
        }
      }
    }
    unstick();
    if (p.ground) {
      p.air = true;
      p.combo = 0;
    }
    p.run += Math.abs(p.vx) * dt;
    p.inv = Math.max(0, p.inv - dt);
    if (p.power > 0) {
      p.power = Math.max(0, p.power - dt);
      p.ghost -= dt;
      if (p.ghost <= 0) {
        p.ghost = 0.045;
        trail.push({ x: p.x, y: p.y, face: p.face, k: !p.ground ? "jump" : Math.floor(p.run / 18) % 2 ? "run1" : "run2", age: 0 });
        if (trail.length > 7) trail.shift();
      }
      if (!p.power) sfx("check");
    }

    for (const s of lv.springs) {
      if (p.vy >= 0 && overlap(p, s.x, s.y, s.w, s.h)) {
        p.vy = -1120;
        p.cut = false;
        p.air = true;
        jumpBuffer = 0;
        p.ground = false;
        p.mover = null;
        p.coyote = 0;
        s.squash = 1;
        p.sx = 0.7;
        p.sy = 1.4;
        sfx("spring");
        buzz(20);
        burst(s.x + s.w / 2, s.y, PAL.i, 8, 140);
      }
    }

    for (const c of lv.coins) {
      if (!c.got && overlap(p, c.x - 8, c.y - 8, 16, 16)) {
        c.got = true;
        got += 1;
        gotAll += 1;
        score += 10;
        sfx("coin");
        burst(c.x, c.y, PAL.l, 6, 120);
        pop(c.x, c.y - 10, "+10");
      }
    }

    for (const it of lv.items) {
      if (!it.got && overlap(p, it.x, it.y, it.w, it.h)) {
        it.got = true;
        p.power = 7;
        score += 100;
        sfx("power");
        buzz(40);
        flash = 0.08;
        burst(it.x + 8, it.y + 8, PAL.l, 18, 200);
        pop(it.x + 8, it.y - 8, `${TX.coffee} +100`, PAL.w);
      }
    }

    for (const ch of lv.checks) {
      if (!ch.on && p.x > ch.x) {
        ch.on = true;
        spawn = { x: ch.x, y: ch.y - PH };
        sfx("check");
        burst(ch.x + 4, ch.y - 60, PAL.l, 10, 140);
        pop(ch.x + 4, ch.y - 80, TX.save, PAL.l);
      }
    }

    if (!fast) {
      const cx0 = Math.floor(p.x / T);
      const cx1 = Math.floor((p.x + PW - 0.01) / T);
      const cy0 = Math.floor(p.y / T);
      const cy1 = Math.floor((p.y + PH - 0.01) / T);
      for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) if (tileAt(cx, cy) === 3 && p.y + PH > cy * T + 14) hurt();
    }

    if (p.y > ROWS * T + 60) {
      p.inv = 0;
      hurt();
    }

    if (lv.boss && !lv.boss.dead && p.x + PW > lv.goal.x - 6) {
      p.x = lv.goal.x - 6 - PW;
      p.vx = 0;
    }
    if (state === "playing" && p.x + PW > lv.goal.x) reachGoal();
  };

  const update = (dt) => {
    clock += dt;
    if (banner) {
      banner.age += dt;
      if (banner.age > 2.2 && state === "playing") banner = null;
    }
    if (freeze > 0) {
      freeze -= dt;
      return;
    }

    for (const m of lv.movers) {
      if (m.cr) {
        const c = m.cr;
        m.dx = m.dy = 0;
        if (!c.t) continue;
        c.t += dt;
        if (c.t > 3.4) {
          c.t = c.vy = 0;
          m.y = m.by;
          continue;
        }
        if (c.t > 0.45) {
          if (!c.vy) burst(m.x + m.w / 2, m.y + 7, PAL.p, 6, 90);
          c.vy = Math.min(900, c.vy + 1600 * dt);
          m.dy = c.vy * dt;
          m.y += m.dy;
        }
        continue;
      }
      const k = Math.sin(clock * m.sp + m.ph);
      const nx = m.bx + k * m.ax;
      const ny = m.by + k * m.ay;
      m.dx = nx - m.x;
      m.dy = ny - m.y;
      m.x = nx;
      m.y = ny;
    }
    for (const s of lv.springs) s.squash = Math.max(0, s.squash - dt * 4);

    if (state === "playing") updatePlayer(dt);

    for (const b of lv.bugs) {
      if (b.dead) {
        b.dead += dt;
        continue;
      }
      if (Math.abs(b.x - camX - viewW / 2) > viewW) continue;
      if (b.fly) {
        const nx = b.bx + Math.sin(clock * 0.9 + b.ph) * b.range;
        b.vx = nx - b.x;
        b.x = nx;
        b.y = b.by + Math.sin(clock * 3.2 + b.ph) * b.amp;
      } else {
        const nx = b.x + b.vx * dt;
        const ahead = b.vx > 0 ? nx + b.w : nx;
        const cx = Math.floor(ahead / T);
        const below = Math.floor((b.y + b.h + 2) / T);
        const mid = Math.floor((b.y + b.h / 2) / T);
        if (tileAt(cx, mid) === 1 || tileAt(cx, below) === 0 || tileAt(cx, below) === 3) b.vx = -b.vx;
        else b.x = nx;
      }
      if (state === "playing" && overlap(p, b.x, b.y, b.w, b.h)) {
        if (p.power > 0) stomp(b, false);
        else if (p.vy > 0 && p.y + PH - p.vy * dt <= b.y + (b.fly ? 14 : 10)) stomp(b, true);
        else hurt();
      }
    }

    if (lv.boss && !lv.boss.gone) updateBoss(dt);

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
    for (const g of trail) g.age += dt;
    while (trail.length && (trail[0].age > 0.3 || !p.power)) trail.shift();

    p.sx += (1 - p.sx) * Math.min(1, dt * 12);
    p.sy += (1 - p.sy) * Math.min(1, dt * 12);
    shake = Math.max(0, shake - dt);
    flash = Math.max(0, flash - dt);

    const ride = p.ground && Math.abs(p.vx) < 20 && p.mover;
    const fx = ride ? p.x - ride.x + ride.bx : p.x;
    camT = Math.max(0, Math.min(lv.W * T - viewW, fx + p.face * 40 - viewW * 0.38));
    camX += (camT - camX) * Math.min(1, dt * 5);
    if (Math.abs(camT - camX) < 0.25) camX = camT;
    hud();
  };

  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };

  const glyph = (str, color, s) => {
    const key = `${str}|${color}|${s}`;
    let c = glyphs.get(key);
    if (c) return c;
    c = blank(Math.max(1, str.length * 4 * s - s), 5 * s);
    const x = c.getContext("2d");
    x.fillStyle = color;
    let cx = 0;
    for (const ch of str) {
      const g = FONT[ch];
      if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") x.fillRect(cx + (i % 3) * s, Math.floor(i / 3) * s, s, s);
      cx += 4 * s;
    }
    if (glyphs.size > 120) glyphs.clear();
    glyphs.set(key, c);
    return c;
  };

  const text = (str, x, y, color, s = 1) => {
    const g = glyph(str, color, s);
    ctx.drawImage(g, Math.round(x - g.width / 2), Math.round(y));
  };

  const shadowText = (str, x, y, color, s = 1) => {
    text(str, x + s, y + s, PAL.k, s);
    text(str, x, y, color, s);
  };

  const drawBackdrop = (t, cam) => {
    ctx.drawImage(sky, 0, 0);
    const so = ((Math.round(cam * 0.05) % 1024) + 1024) % 1024;
    ctx.drawImage(city.stars, -so, 0);
    if (VW > 1024 - so) ctx.drawImage(city.stars, 1024 - so, 0);
    for (const s of city.twinkle) {
      const x = (((s.x - so) % 1024) + 1024) % 1024;
      if (x >= VW || Math.sin(t * 2 + s.b * 20) <= 0.6) continue;
      rect(x, s.y, 1, 1, PAL.w);
      if (s.b > 0.85) {
        rect(x - 1, s.y, 1, 1, "#8a82b8");
        rect(x + 1, s.y, 1, 1, "#8a82b8");
        rect(x, s.y - 1, 1, 1, "#8a82b8");
        rect(x, s.y + 1, 1, 1, "#8a82b8");
      }
    }
    const fo = Math.round(cam * 0.15) % 512;
    for (let x = -fo; x < VW; x += 512) ctx.drawImage(city.far, x, 0);
    const near = city.near[Math.floor(t / 0.6) % 2];
    const no = Math.round(cam * 0.35) % 640;
    for (let x = -no; x < VW; x += 640) ctx.drawImage(near, x, 0);
  };

  const drawHero = (img, x, y, w, h) => ctx.drawImage(img, x - Math.round(w / 2), y - h, w, h);

  const drawPlayer = (cam) => {
    for (const g of trail) {
      ctx.globalAlpha = 0.45 * (1 - g.age / 0.3);
      drawHero(art[g.face < 0 ? `${g.k}GL` : `${g.k}G`], Math.round((g.x + PW / 2) / 2) - cam, Math.round((g.y + PH) / 2), 12, 16);
    }
    ctx.globalAlpha = 1;
    if (p.inv > 0 && Math.floor(p.inv * 12) % 2 === 0) return;
    let k = "idle";
    if (!p.ground) k = "jump";
    else if (Math.abs(p.vx) > 20) k = Math.floor(p.run / 18) % 2 ? "run1" : "run2";
    const glow = p.power > 0 && (p.power > 1.5 || Math.floor(p.power * 10) % 2);
    const img = art[`${k}${glow && Math.floor(clock * 12) % 3 === 0 ? "G" : ""}${p.face < 0 ? "L" : ""}`];
    const w = Math.max(8, Math.round(12 * p.sx));
    const h = Math.max(10, Math.round(16 * p.sy));
    const m = p.ground && p.mover;
    let cx;
    if (m) {
      const off = (p.x - m.x + PW / 2) / 2;
      if (p.rideM !== m || Math.abs(off - p.ride) > 0.75) {
        p.rideM = m;
        p.ride = Math.round(off);
      }
      cx = Math.round((m.x - camX) / 2) + p.ride;
    } else {
      p.rideM = null;
      cx = Math.round((p.x + PW / 2 - camX) / 2);
    }
    const by = m ? Math.round(m.y / 2) : Math.round((p.y + PH) / 2);
    rect(cx - 5, by, 10, 1, "rgba(0,0,0,0.35)");
    drawHero(img, cx, by, w, h);
  };

  function draw() {
    if (!VW || !lv) return;
    const t = clock;
    const sx = shake > 0 ? Math.round((Math.random() - 0.5) * shake * 14) : 0;
    const sy = shake > 0 ? Math.round((Math.random() - 0.5) * shake * 8) : 0;
    const cam = Math.round(camX / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawBackdrop(t, cam);
    ctx.setTransform(1, 0, 0, 1, sx, sy);
    ctx.drawImage(levelImg, cam, 0, VW, VH, 0, 0, VW, VH);
    const vis = (x, w = 16) => x + w > -4 && x < VW + 4;

    for (const m of lv.movers) {
      const x = Math.round((m.x - camX) / 2);
      const w = m.w / 2;
      if (!vis(x, w)) continue;
      const y = Math.round(m.y / 2);
      if (m.cr) {
        if (m.y > ROWS * T) continue;
        const wob = m.cr.t > 0 && m.cr.t < 0.45 ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
        if (!m.cr.t && m.cr.vy === 0 && Math.floor(t * 3) % 4 === 0) rect(x + 2, y - 1, w - 4, 1, PAL.r);
        for (let i = 0; i < w; i += 16) ctx.drawImage(art.crumble, x + i + wob, y);
        continue;
      }
      for (let i = 0; i < w; i += 16) ctx.drawImage(art.mover, x + i, y);
      if (Math.floor(t * 4) % 2) {
        rect(x + 1, y + 7, 2, 1, PAL.i);
        rect(x + w - 3, y + 7, 2, 1, PAL.i);
      }
    }

    for (const s of lv.springs) {
      const x = Math.round(s.x / 2) - cam;
      if (!vis(x)) continue;
      const base = Math.round((s.y + s.h) / 2);
      const h = s.squash > 0.75 ? 4 : s.squash > 0.3 ? 11 : 7;
      rect(x + 1, base - 1, 10, 1, PAL.k);
      for (let i = 0; i < h - 2; i++) rect(x + (i % 2 ? 3 : 6), base - 2 - i, 3, 1, PAL.g);
      rect(x, base - h, 12, 2, PAL.i);
      rect(x, base - h, 12, 1, PAL.I);
    }

    for (const ch of lv.checks) {
      const x = Math.round(ch.x / 2) - cam;
      if (!vis(x)) continue;
      const y = Math.round(ch.y / 2);
      rect(x, y - 32, 1, 32, PAL.g);
      rect(x - 1, y - 33, 3, 2, PAL.w);
      const wv = ch.on ? Math.round(Math.sin(t * 6)) : 0;
      for (let i = 0; i < 9; i++) rect(x + 1 + i, y - 31 + (i > 4 ? wv : 0), 1, 6 - Math.floor(i / 2), ch.on ? PAL.l : PAL.G);
    }

    const gx = Math.round(lv.goal.x / 2) - cam;
    const locked = lv.boss && !lv.boss.dead;
    if (vis(gx, 40)) {
      const gy = Math.round(lv.goal.y / 2);
      if (locked) {
        for (let i = 0; i < 9; i++) rect(gx - 4, gy - 4 - i * 9, 2, 6, Math.floor(t * 4 + i) % 2 ? PAL.p : PAL.G);
      }
      rect(gx, gy - 76, 2, 76, PAL.w);
      rect(gx - 1, gy - 79, 4, 4, PAL.l);
      rect(gx - 3, gy - 2, 8, 2, PAL.g);
      for (let i = 0; i < 30; i++) {
        const wv = Math.round(Math.sin(t * 5 - i * 0.3) * 1.5);
        rect(gx + 2 + i, gy - 74 + wv, 1, 15, locked ? (i % 6 === 5 ? PAL.k : PAL.G) : i % 6 === 5 ? PAL.L : PAL.l);
      }
      text(locked ? "LOCK" : "LIVE", gx + 17, gy - 69 + Math.round(Math.sin(t * 5 - 4.5) * 1.5), locked ? PAL.g : PAL.k);
    }

    for (const it of lv.items) {
      if (it.got) continue;
      const x = Math.round(it.x / 2) - cam;
      if (!vis(x)) continue;
      const y = Math.round(it.y / 2) + Math.round(Math.sin(t * 4) * 2);
      if (Math.floor(t * 6) % 2) {
        rect(x - 2, y + 2, 1, 1, PAL.l);
        rect(x + 10, y + 5, 1, 1, PAL.l);
      }
      ctx.drawImage(art.coffee, x, y);
    }

    for (const c of lv.coins) {
      if (c.got) continue;
      const x = Math.round(c.x / 2) - 4 - cam;
      if (!vis(x, 8)) continue;
      const f = Math.floor(t * 8 + c.x * 0.02) % 4;
      const bob = Math.round(Math.sin(t * 3 + c.x) * 1.5);
      ctx.drawImage(art[["coin0", "coin1", "coin2", "coin1"][f]], x, Math.round(c.y / 2) - 4 + bob);
    }

    for (const b of lv.bugs) {
      if (b.dead && b.dead > 0.4) continue;
      const x = Math.round(b.x / 2) - cam;
      if (!vis(x)) continue;
      const y = Math.round(b.y / 2);
      const key = Math.floor(t * 8 + b.x) % 2 ? "bug1" : "bug2";
      const img = art[b.vx > 0 ? `${key}L` : key];
      if (b.dead) {
        ctx.globalAlpha = Math.floor(b.dead * 20) % 2 ? 0.4 : 1;
        ctx.drawImage(img, 0, 4, 14, 6, x, y + 6, 14, 4);
        ctx.globalAlpha = 1;
        continue;
      }
      if (b.fly) {
        const up = Math.floor(t * 16 + b.ph) % 2;
        rect(x + 1, y + (up ? 0 : 3), 5, 2, PAL.I);
        rect(x + 8, y + (up ? 0 : 3), 5, 2, PAL.I);
      }
      ctx.drawImage(img, x, y);
    }

    const bo = lv.boss;
    if (bo && !bo.gone) {
      const x = Math.round(bo.x / 2) - cam;
      const y = Math.round(bo.y / 2);
      if (vis(x, 28)) {
        const L = bo.vx > 0 ? "L" : "";
        if (bo.dead) {
          ctx.globalAlpha = Math.floor(bo.dead * 20) % 2 ? 0.35 : 1;
          ctx.drawImage(art[`bugW${L}`], x, y + 10, 28, 10);
          ctx.globalAlpha = 1;
        } else {
          const white = bo.inv > 0 && Math.floor(bo.inv * 20) % 2;
          const img = art[white ? `bugW${L}` : `${Math.floor(t * (bo.awake ? 10 : 3)) % 2 ? "bug1" : "bug2"}${L}`];
          const sq = bo.vy ? 1 : 0;
          rect(x + 4, y + 20, 20, 1, "rgba(0,0,0,0.35)");
          ctx.drawImage(img, x - sq, y - sq * 2, 28 + sq * 2, 20 + sq * 2);
          rect(x + 8, y - 3, 12, 2, PAL.l);
          rect(x + 8, y - 6, 2, 3, PAL.l);
          rect(x + 13, y - 7, 2, 4, PAL.l);
          rect(x + 18, y - 6, 2, 3, PAL.l);
          rect(x + 13, y - 7, 2, 1, PAL.w);
        }
      }
    }

    drawPlayer(cam);

    for (const pt of parts) {
      if (pt.age / pt.life > 0.7 && Math.floor(pt.age * 30) % 2) continue;
      rect(Math.round(pt.x / 2) - cam, Math.round(pt.y / 2), pt.size, pt.size, pt.color);
    }
    for (const o of pops) {
      if (o.age > 0.55 && Math.floor(o.age * 20) % 2) continue;
      shadowText(o.text, Math.round(o.x / 2) - cam, Math.round(o.y / 2), o.color);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (p.power > 0) {
      const w = Math.round((p.power / 7) * 40);
      rect(VW / 2 - 21, 5, 42, 4, PAL.k);
      rect(VW / 2 - 20, 6, w, 2, Math.floor(t * 10) % 2 ? PAL.l : PAL.w);
    }
    if (bo && bo.awake && !bo.dead) {
      const bx = Math.round(VW / 2) - 31;
      shadowText(TX.bossName, VW / 2, VH - 20, PAL.p);
      rect(bx, VH - 12, 62, 5, PAL.k);
      for (let i = 0; i < 3; i++) rect(bx + 1 + i * 20, VH - 11, 19, 3, i < bo.hp ? (bo.inv > 0 && Math.floor(t * 20) % 2 ? PAL.w : PAL.p) : PAL.G);
    }
    if (banner && (state !== "playing" || banner.age < 2.2)) {
      const a = banner.age;
      const y = VH / 2 - 34 + (a < 0.25 ? Math.round((0.25 - a) * -120) : 0);
      if (state === "playing" && a > 1.8 && Math.floor(a * 16) % 2) return finishDraw();
      shadowText(banner.text, VW / 2, y, PAL.l, VW < 230 ? 2 : 3);
      if (banner.sub) shadowText(banner.sub, VW / 2, y + 22, PAL.w, 1);
    }
    if (state === "won") {
      shadowText(TX.win, VW / 2, VH / 2 - 22, PAL.l, 3);
      shadowText(`${TX.score} ${score}`, VW / 2, VH / 2 + 2, PAL.w, 1);
    }
    finishDraw();
  }

  const finishDraw = () => {
    if (flash > 0) rect(0, 0, VW, VH, "rgba(244,114,182,0.25)");
    if (state === "paused") {
      rect(0, 0, VW, VH, "rgba(13,10,26,0.55)");
    }
  };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const elapsed = now - last;
    if (elapsed < 10) return;
    last = now;
    const dt = Math.min(0.05, elapsed / 1000);
    const n = Math.ceil(dt * 120 - 0.01);
    for (let i = 0; i < n; i++) update(dt / n);
    draw();
    if (state === "over" && !parts.length) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const run = () => {
    if (raf || !visible) return;
    last = performance.now() - 16;
    raf = requestAnimationFrame(frame);
  };

  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const pause = () => {
    if (state !== "playing") return;
    state = "paused";
    keys.left = keys.right = keys.jump = false;
    halt();
    stopMusic();
    draw();
    onPause(true);
  };

  const resume = () => {
    if (state !== "paused") return;
    state = "playing";
    ensureAudio();
    canvas.focus({ preventScroll: true });
    run();
    playMusic();
    onPause(false);
  };

  const KEYS = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", " ": "jump", ArrowUp: "jump", w: "jump", W: "jump" };
  const press = (k, down) => {
    if (state !== "playing") return;
    if (k === "jump" && down && !keys.jump) {
      jumpBuffer = 0.12;
      fresh = true;
    }
    keys[k] = down;
  };
  const onKey = (e) => {
    if ((e.key === "p" || e.key === "P" || e.key === "Escape") && e.type === "keydown" && (state === "playing" || state === "paused")) {
      e.preventDefault();
      return state === "playing" ? pause() : resume();
    }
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
    if (document.hidden) pause();
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        if (state === "playing") pause();
        else halt();
      } else if (state === "clear" || state === "won" || state === "lost") run();
    },
    { threshold: 0.2 }
  );

  addEventListener("keydown", onKey);
  addEventListener("keyup", onKey);
  addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVisibility);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  io.observe(canvas);
  resize();

  return {
    start() {
      if (!muted) ensureAudio();
      reset();
      state = "playing";
      clock = 0;
      hud();
      canvas.focus({ preventScroll: true });
      visible = true;
      run();
      playMusic();
    },
    pause,
    resume,
    press,
    mute(v) {
      muted = v;
      if (v) stopMusic();
      else if (state === "playing") {
        ensureAudio();
        playMusic();
      }
    },
    destroy() {
      state = "over";
      halt();
      stopMusic();
      clearTimeout(stageTimer);
      clearTimeout(endTimer);
      ro.disconnect();
      io.disconnect();
      removeEventListener("keydown", onKey);
      removeEventListener("keyup", onKey);
      removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
