import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

// Every surface texture of the studio is painted here on a small 2D canvas: nothing extra to download.

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function texture(c, { repeat, srgb = true } = {}) {
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

// Deterministic noise, so the room looks the same on every visit.
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function speckle(g, w, h, r, n, light = 0.04, dark = 0.1) {
  // Two paths, two fills: thousands of separate fillRect calls were a noticeable part of the load.
  const paths = [new Path2D(), new Path2D()];
  for (let i = 0; i < n; i++) paths[r() > 0.5 ? 0 : 1].rect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  g.fillStyle = `rgba(255,255,255,${light})`;
  g.fill(paths[0]);
  g.fillStyle = `rgba(0,0,0,${dark})`;
  g.fill(paths[1]);
}

/** Old red-brown brick with mortar lines, each brick slightly different. */
export function brickTexture(repeat) {
  const W = 512;
  const H = 512;
  const [c, g] = canvas(W, H);
  const r = rng(3);
  g.fillStyle = "#2a2220";
  g.fillRect(0, 0, W, H);
  const bw = 128;
  const bh = 42;
  for (let row = 0; row * bh < H; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let x = -bw; x < W + bw; x += bw) {
      const tone = 70 + r() * 40;
      g.fillStyle = `rgb(${tone + 30},${tone * 0.62},${tone * 0.5})`;
      g.fillRect(x + off + 3, row * bh + 3, bw - 6, bh - 6);
      g.fillStyle = `rgba(0,0,0,${r() * 0.25})`;
      g.fillRect(x + off + 3, row * bh + 3 + (bh - 6) * r(), bw - 6, 3 + r() * 6);
    }
  }
  speckle(g, W, H, r, 7000, 0.05, 0.14);
  return texture(c, { repeat });
}

/** Warm oak floorboards. */
export function woodTexture(repeat) {
  const W = 512;
  const H = 512;
  const [c, g] = canvas(W, H);
  const r = rng(5);
  const plank = 64;
  for (let x = 0; x < W; x += plank) {
    const tone = 0.75 + r() * 0.3;
    g.fillStyle = `rgb(${(122 * tone) | 0},${(84 * tone) | 0},${(56 * tone) | 0})`;
    g.fillRect(x, 0, plank, H);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(${r() > 0.5 ? "40,24,14" : "190,140,96"},${0.08 + r() * 0.12})`;
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      const gx = x + r() * plank;
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + r() * 8 - 4, H * 0.3, gx + r() * 8 - 4, H * 0.7, gx + r() * 6 - 3, H);
      g.stroke();
    }
    g.fillStyle = "rgba(0,0,0,0.5)";
    g.fillRect(x, 0, 2, H);
    const cut = r() * H;
    g.fillRect(x, cut, plank, 2);
  }
  return texture(c, { repeat });
}

/** Weathered concrete for the roof and the buildings' parapets. */
export function concreteTexture(repeat) {
  const [c, g] = canvas(256, 256);
  const r = rng(9);
  g.fillStyle = "#3a3a3e";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 24; i++) {
    const x = r() * 256;
    const y = r() * 256;
    const rad = 20 + r() * 70;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  }
  speckle(g, 256, 256, r, 3000);
  return texture(c, { repeat });
}

/** A woven rug with a border. */
export function rugTexture() {
  const [c, g] = canvas(512, 340);
  const r = rng(13);
  g.fillStyle = "#2b2a3a";
  g.fillRect(0, 0, 512, 340);
  g.strokeStyle = "#c9b98f";
  g.lineWidth = 6;
  g.strokeRect(22, 22, 468, 296);
  g.strokeStyle = "rgba(155,135,255,0.55)";
  g.lineWidth = 3;
  g.strokeRect(40, 40, 432, 260);
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = "rgba(201,185,143,0.25)";
    g.beginPath();
    g.moveTo(256, 70 + i * 4);
    g.lineTo(150 + i * 6, 170);
    g.lineTo(256, 270 - i * 4);
    g.lineTo(362 - i * 6, 170);
    g.closePath();
    g.stroke();
  }
  speckle(g, 512, 340, r, 9000, 0.05, 0.12);
  return texture(c);
}

/** A soft round falloff, shared by every glow, light pool and contact shadow. */
export function glowTexture() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.3, "rgba(255,255,255,0.5)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return texture(c, { srgb: false });
}

/** Rows of book spines for the shelf. */
export function booksTexture() {
  const [c, g] = canvas(512, 128);
  const r = rng(21);
  const colors = ["#5b3b8c", "#2f4858", "#8a3b2e", "#c9b98f", "#2b2622", "#3d6b4f", "#9b87ff", "#d8c39a", "#1f2a44"];
  let x = 0;
  while (x < 512) {
    const w = 10 + r() * 16;
    const h = 80 + r() * 44;
    g.fillStyle = colors[(r() * colors.length) | 0];
    g.fillRect(x, 128 - h, w - 1, h);
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.fillRect(x + 2, 128 - h + 10, w - 5, 2);
    g.fillRect(x + 2, 128 - 16, w - 5, 2);
    x += w;
  }
  return texture(c);
}

/** Night sky gradient with the glow of the city on the horizon. */
export function skyTexture() {
  const [c, g] = canvas(16, 512);
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#04040a");
  grad.addColorStop(0.35, "#0b0b1c");
  grad.addColorStop(0.47, "#2a1f3d");
  grad.addColorStop(0.5, "#4a3150");
  grad.addColorStop(0.53, "#1c1626");
  grad.addColorStop(1, "#0a0a10");
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 512);
  return texture(c);
}
