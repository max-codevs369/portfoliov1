import { createHash } from "node:crypto";

export const WINDOW_S = 26 * 60 * 60;
const BOT = /bot|crawl|spider|slurp|lighthouse|headless|pagespeed|gtmetrix|pingdom|uptime|monitor|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|curl|wget|python|axios|node-fetch|undici|go-http|java\/|okhttp|postman/i;

export const isBot = (ua) => !ua || ua.length < 20 || BOT.test(ua);

// The calendar day in Western Indonesian Time, so "today" turns over at local midnight.
export const dayKey = (now = Date.now()) => new Date(now + 7 * 3600e3).toISOString().slice(0, 10);

// Only a salted hash is stored, never the address, and it expires shortly after its day ends.
export const fingerprint = (ip, ua, salt) => createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("base64url").slice(0, 32);

const SCRIPT = `
local fresh = 0
if ARGV[1] == "1" and redis.call("SET", KEYS[1], "1", "NX", "EX", ARGV[2]) then
  fresh = 1
  redis.call("INCR", KEYS[2])
  redis.call("INCR", KEYS[3])
  redis.call("EXPIRE", KEYS[3], 172800)
end
return { redis.call("GET", KEYS[2]) or "0", redis.call("GET", KEYS[3]) or "0", fresh }
`;

export function upstashStore({
  url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
  timeout = 3000,
} = {}) {
  if (!url || !token) return null;
  return {
    name: "upstash",
    async hit({ id, day, count }) {
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(["EVAL", SCRIPT, "3", `visit:${day}:${id}`, "visits:total", `visits:day:${day}`, count ? "1" : "0", String(WINDOW_S)]),
        signal: AbortSignal.timeout(timeout),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.result)) throw new Error(data.error || `HTTP ${res.status}`);
      const [total, today, fresh] = data.result;
      return { total: Number(total) || 0, today: Number(today) || 0, fresh: fresh === 1 };
    },
  };
}

export function memoryStore({ now = () => Date.now() } = {}) {
  const seen = new Map();
  const days = new Map();
  let total = 0;
  return {
    name: "memory",
    async hit({ id, day, count }) {
      const t = now();
      let fresh = false;
      const key = `${day}:${id}`;
      if (count && !(seen.get(key) > t)) {
        if (seen.size > 50000) seen.clear();
        seen.set(key, t + WINDOW_S * 1000);
        total += 1;
        days.set(day, (days.get(day) || 0) + 1);
        fresh = true;
      }
      return { total, today: days.get(day) || 0, fresh };
    },
  };
}

export const defaultStore = () => upstashStore() || (process.env.VERCEL ? null : memoryStore());
