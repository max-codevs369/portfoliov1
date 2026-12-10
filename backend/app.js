import { randomUUID } from "node:crypto";
import express from "express";
import { waitUntil } from "@vercel/functions";
import { dayKey, defaultStore, fingerprint, isBot } from "./visits.js";

const SITE = process.env.SITE_URL || "https://ganigustio.vercel.app";
const INBOX = process.env.CONTACT_INBOX || "ghanigustio28@gmail.com";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const QUICK_MS = 8000;
const ALLOWED = [SITE, /^https:\/\/ganigustio(-[a-z0-9-]+)?\.vercel\.app$/, /^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/];

export class DeliveryError extends Error {
  constructor(message, code = "delivery") {
    super(message);
    this.code = code;
  }
}

const clean = (value, max) =>
  [...String(value ?? "")]
    .filter((c) => c.charCodeAt(0) > 31 || c === "\n" || c === "\t")
    .join("")
    .trim()
    .slice(0, max);

const allowedOrigin = (origin) => !origin || ALLOWED.some((rule) => (typeof rule === "string" ? rule === origin : rule.test(origin)));

function validate(body) {
  const data = {
    name: clean(body.name, 80),
    email: clean(body.email, 120),
    message: clean(body.message, 3000),
  };
  const fields = {};
  if (data.name.length < 2) fields.name = "Namanya diisi dulu ya.";
  if (!EMAIL.test(data.email)) fields.email = "Alamat emailnya sepertinya belum benar.";
  if (data.message.length < 10) fields.message = "Pesannya minimal 10 huruf ya.";
  return { data, fields };
}

function limiter(hits) {
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || "unknown";
    const list = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
    if (list.length >= LIMIT) {
      const retry = Math.ceil((WINDOW_MS - (now - list[0])) / 1000);
      res.set("Retry-After", String(retry));
      res.set("RateLimit-Remaining", "0");
      return res.status(429).json({ ok: false, error: `Kebanyakan pesan nih. Coba lagi ${Math.ceil(retry / 60)} menit lagi ya.` });
    }
    list.push(now);
    hits.set(key, list);
    if (hits.size > 5000) hits.clear();
    res.set("RateLimit-Limit", String(LIMIT));
    res.set("RateLimit-Remaining", String(LIMIT - list.length));
    next();
  };
}

const escape = (v) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export async function viaResend({ name, email, message }, { key = process.env.RESEND_API_KEY, timeout = 15000 } = {}) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "Portofolio Gani <onboarding@resend.dev>",
      to: [INBOX],
      reply_to: email,
      subject: `Pesan portofolio dari ${name}`,
      text: `${message}

— ${name} <${email}>`,
      html: `<div style="font-family:sans-serif;font-size:15px;line-height:1.6"><p style="white-space:pre-wrap">${escape(message)}</p><hr><p><b>${escape(name)}</b> &lt;${escape(email)}&gt;<br>Balas email ini untuk langsung menjawab.</p></div>`,
    }),
    signal: AbortSignal.timeout(timeout),
  });
  if (res.ok) return;
  const data = await res.json().catch(() => ({}));
  const text = String(data.message || `HTTP ${res.status}`);
  throw new DeliveryError(text, [401, 403, 422].includes(res.status) ? "activation" : "delivery");
}

async function viaFormSubmit({ name, email, message }, timeout = 90000) {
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
    signal: AbortSignal.timeout(timeout),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && String(data.success) === "true") return;
  const text = String(data.message || `HTTP ${res.status}`);
  throw new DeliveryError(text, /activation/i.test(text) ? "activation" : "delivery");
}

const deliver = (payload) => (process.env.RESEND_API_KEY ? viaResend(payload) : viaFormSubmit(payload));

async function deliverWithRetry(send, payload) {
  try {
    return await send(payload);
  } catch (err) {
    if (err.code === "activation") throw err;
    await new Promise((r) => setTimeout(r, 1500));
    return send(payload);
  }
}

const settleWithin = (promise, ms) =>
  Promise.race([
    promise.then(() => ({ state: "sent" }), (error) => ({ state: "failed", error })),
    new Promise((r) => setTimeout(() => r({ state: "pending" }), ms)),
  ]);

export function createApp({ send = deliver, quickMs = QUICK_MS, background = waitUntil, visits = defaultStore(), salt = process.env.VISIT_SALT || "gani-portfolio", now = Date.now } = {}) {
  const hits = new Map();
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", true);

  app.use("/api", (req, res, next) => {
    const id = req.get("x-vercel-id") || randomUUID();
    const started = performance.now();
    req.id = id;
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Request-Id": id,
    });
    const end = res.end;
    res.end = function (...args) {
      if (!res.headersSent) res.set("Server-Timing", `app;dur=${(performance.now() - started).toFixed(1)}`);
      return end.apply(this, args);
    };
    next();
  });

  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (req, res) => {
    res.json({ ok: true, service: "portfolio-api", mailer: process.env.RESEND_API_KEY ? "resend" : "formsubmit", visits: visits?.name || "off", uptime: Math.round(process.uptime()), time: new Date().toISOString() });
  });

  app.post(
    "/api/contact",
    (req, res, next) => {
      if (!allowedOrigin(req.get("origin"))) return res.status(403).json({ ok: false, error: "Asal permintaan tidak dikenal." });
      if (!req.is("application/json")) return res.status(415).json({ ok: false, error: "Kirim dalam format JSON ya." });
      next();
    },
    (req, res, next) => {
      if (clean(req.body?.website, 200)) return res.json({ ok: true });
      const { data, fields } = validate(req.body || {});
      if (Object.keys(fields).length) return res.status(422).json({ ok: false, error: Object.values(fields)[0], fields });
      req.contact = data;
      next();
    },
    limiter(hits),
    async (req, res) => {
      const job = deliverWithRetry(send, req.contact);
      const result = await settleWithin(job, quickMs);
      if (result.state === "sent") return res.json({ ok: true, status: "sent" });
      if (result.state === "pending") {
        background(job.catch((err) => console.error(`[${req.id}] background delivery failed: ${err.message}`)));
        return res.status(202).json({ ok: true, status: "queued" });
      }
      console.error(`[${req.id}] delivery failed: ${result.error.message}`);
      if (result.error.code === "activation") {
        return res.status(503).json({ ok: false, code: "activation", error: "Kotak masuk saya belum aktif." });
      }
      res.status(502).json({ ok: false, code: "delivery", error: "Server email lagi lambat." });
    },
  );

  app.post("/api/visit", async (req, res) => {
    if (!allowedOrigin(req.get("origin"))) return res.status(403).json({ ok: false, error: "Asal permintaan tidak dikenal." });
    if (!visits) return res.status(503).json({ ok: false, code: "unconfigured" });
    const ua = clean(req.get("user-agent"), 400);
    const count = !isBot(ua) && req.get("sec-purpose") !== "prefetch";
    try {
      const { total, today, fresh } = await visits.hit({ id: fingerprint(req.ip || "unknown", ua, salt), day: dayKey(now()), count });
      res.json({ ok: true, total, today, counted: fresh });
    } catch (err) {
      console.error(`[${req.id}] visit store failed: ${err.message}`);
      res.status(503).json({ ok: false, code: "store" });
    }
  });

  app.use("/api", (req, res) => res.status(404).json({ ok: false, error: "Tidak ditemukan." }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.type === "entity.too.large" ? 413 : err.status || 400;
    res.status(status).json({ ok: false, error: status === 413 ? "Pesannya kepanjangan." : "Permintaan tidak valid." });
  });

  return app;
}

export default createApp();
