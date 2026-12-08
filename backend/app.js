import express from "express";

const SITE = process.env.SITE_URL || "https://ganigustio.vercel.app";
const INBOX = process.env.CONTACT_INBOX || "ghani170807@gmail.com";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;

const clean = (value, max) =>
  [...String(value ?? "")]
    .filter((c) => c.charCodeAt(0) > 31 || c === "\n" || c === "\t")
    .join("")
    .trim()
    .slice(0, max);

function rateLimited(hits, ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT;
}

export function createApp({ send = deliver } = {}) {
  const hits = new Map();
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", true);
  app.use(express.json({ limit: "16kb" }));

  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Content-Type-Options", "nosniff");
    next();
  });

  app.get("/api/health", (req, res) => {
    res.json({ ok: true, service: "portfolio-api", time: new Date().toISOString() });
  });

  app.post("/api/contact", async (req, res) => {
    const body = req.body || {};
    if (clean(body.website, 200)) return res.json({ ok: true });

    const name = clean(body.name, 80);
    const email = clean(body.email, 120);
    const message = clean(body.message, 3000);

    if (name.length < 2) return res.status(422).json({ ok: false, error: "Namanya diisi dulu ya." });
    if (!EMAIL.test(email)) return res.status(422).json({ ok: false, error: "Alamat emailnya sepertinya belum benar." });
    if (message.length < 10) return res.status(422).json({ ok: false, error: "Pesannya minimal 10 huruf ya." });
    if (rateLimited(hits, req.ip || "unknown")) return res.status(429).json({ ok: false, error: "Terlalu banyak pesan dalam waktu dekat." });

    try {
      await send({ name, email, message });
      res.json({ ok: true });
    } catch (err) {
      console.error("contact delivery failed:", err.message);
      res.status(502).json({ ok: false, error: "Server email sedang bermasalah." });
    }
  });

  app.use("/api", (req, res) => res.status(404).json({ ok: false, error: "Tidak ditemukan." }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.type === "entity.too.large" ? 413 : err.status || 400;
    res.status(status).json({ ok: false, error: "Permintaan tidak valid." });
  });

  return app;
}

async function deliver({ name, email, message }) {
  const res = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Origin: SITE,
      Referer: `${SITE}/`,
    },
    body: JSON.stringify({
      name,
      email,
      message,
      _replyto: email,
      _subject: `Pesan portofolio dari ${name}`,
      _template: "box",
      _captcha: "false",
    }),
    signal: AbortSignal.timeout(12000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || String(data.success) !== "true") throw new Error(data.message || `HTTP ${res.status}`);
}

export default createApp();
