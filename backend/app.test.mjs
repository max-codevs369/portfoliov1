import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp, DeliveryError, viaResend } from "./app.js";
import { dayKey, fingerprint, memoryStore, upstashStore } from "./visits.js";

async function withServer(send, fn, opts = {}) {
  const queued = [];
  const server = createApp({ send, quickMs: 200, background: (p) => queued.push(p), ...opts }).listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base, queued);
  } finally {
    server.close();
  }
}

const valid = { name: "Budi", email: "budi@example.com", message: "Halo, mau tanya proyek." };
const post = (base, body, headers = {}) =>
  fetch(`${base}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });

test("health responds with tracing headers", async () => {
  await withServer(async () => {}, async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).ok, true);
    assert.ok(res.headers.get("x-request-id"));
    assert.match(res.headers.get("server-timing"), /app;dur=/);
    assert.equal(res.headers.get("x-powered-by"), null);
  });
});

test("valid message is delivered", async () => {
  const sent = [];
  await withServer(async (m) => sent.push(m), async (base) => {
    const res = await post(base, valid);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).status, "sent");
    assert.equal(sent.length, 1);
    assert.equal(res.headers.get("ratelimit-remaining"), "4");
  });
});

test("slow delivery is accepted and finished in the background", async () => {
  let done = false;
  const slow = () => new Promise((r) => setTimeout(() => { done = true; r(); }, 500));
  await withServer(slow, async (base, queued) => {
    const res = await post(base, valid);
    assert.equal(res.status, 202);
    assert.equal((await res.json()).status, "queued");
    assert.equal(queued.length, 1);
    await queued[0];
    assert.equal(done, true);
  });
});

test("inactive inbox is reported clearly", async () => {
  await withServer(async () => { throw new DeliveryError("This form needs Activation", "activation"); }, async (base) => {
    const res = await post(base, valid);
    assert.equal(res.status, 503);
    assert.equal((await res.json()).code, "activation");
  });
});

test("a failed delivery is retried once", async () => {
  let calls = 0;
  await withServer(async () => { calls += 1; if (calls === 1) throw new Error("blip"); }, async (base) => {
    const res = await post(base, valid);
    assert.equal(res.status, 200);
    assert.equal(calls, 2);
  }, { quickMs: 4000 });
});

test("two failures return 502", async () => {
  await withServer(async () => { throw new Error("down"); }, async (base) => {
    const res = await post(base, valid);
    assert.equal(res.status, 502);
  }, { quickMs: 4000 });
});

test("invalid input is rejected with field errors", async () => {
  await withServer(async () => {}, async (base) => {
    const res = await post(base, { name: "B", email: "bukan-email", message: "pendek" });
    assert.equal(res.status, 422);
    const data = await res.json();
    assert.deepEqual(Object.keys(data.fields).sort(), ["email", "message", "name"]);
  });
});

test("foreign origins and non-json bodies are refused", async () => {
  await withServer(async () => {}, async (base) => {
    assert.equal((await post(base, valid, { Origin: "https://evil.example" })).status, 403);
    assert.equal((await post(base, valid, { Origin: "https://ganigustio.vercel.app" })).status, 200);
    const form = await fetch(`${base}/api/contact`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "hi" });
    assert.equal(form.status, 415);
  });
});

test("honeypot is silently accepted without sending", async () => {
  const sent = [];
  await withServer(async (m) => sent.push(m), async (base) => {
    const res = await post(base, { ...valid, website: "http://spam" });
    assert.equal(res.status, 200);
    assert.equal(sent.length, 0);
  });
});

test("rate limit kicks in after five messages", async () => {
  await withServer(async () => {}, async (base) => {
    for (let i = 0; i < 5; i++) assert.equal((await post(base, valid)).status, 200);
    const res = await post(base, valid);
    assert.equal(res.status, 429);
    assert.ok(Number(res.headers.get("retry-after")) > 0);
  });
});

test("oversized body is rejected", async () => {
  await withServer(async () => {}, async (base) => {
    const res = await post(base, { ...valid, message: "x".repeat(20000) });
    assert.equal(res.status, 413);
  });
});

test("unknown api route is 404 json", async () => {
  await withServer(async () => {}, async (base) => {
    const res = await fetch(`${base}/api/nope`);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).ok, false);
  });
});

test("resend sends to the inbox with reply-to and escaped html", async () => {
  const real = globalThis.fetch;
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = { url, init };
    return new Response(JSON.stringify({ id: "x" }), { status: 200 });
  };
  try {
    await viaResend({ name: "Budi <b>", email: "budi@example.com", message: "Halo <script>" }, { key: "re_test" });
  } finally {
    globalThis.fetch = real;
  }
  const body = JSON.parse(sent.init.body);
  assert.equal(sent.url, "https://api.resend.com/emails");
  assert.equal(sent.init.headers.Authorization, "Bearer re_test");
  assert.equal(body.reply_to, "budi@example.com");
  assert.ok(body.html.includes("&lt;script&gt;"));
  assert.ok(!body.html.includes("<script>"));
});

test("resend rejecting the key is reported as an inbox problem", async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ message: "API key is invalid" }), { status: 401 });
  try {
    await assert.rejects(viaResend({ name: "A", email: "a@b.co", message: "x" }, { key: "bad" }), (e) => e.code === "activation");
  } finally {
    globalThis.fetch = real;
  }
});

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const visit = (base, ua = CHROME, ip = "203.0.113.7", headers = {}) =>
  fetch(`${base}/api/visit`, { method: "POST", headers: { "User-Agent": ua, "X-Forwarded-For": ip, ...headers } }).then(async (r) => ({ status: r.status, ...(await r.json()) }));

test("a visitor is counted once per day, not per refresh", async () => {
  let clock = Date.parse("2026-12-10T05:00:00Z");
  const now = () => clock;
  await withServer(async () => {}, async (base) => {
    const first = await visit(base);
    assert.deepEqual([first.status, first.total, first.today, first.counted], [200, 1, 1, true]);
    for (let i = 0; i < 3; i++) assert.equal((await visit(base)).total, 1);
    assert.equal((await visit(base, IPHONE)).total, 2);
    assert.equal((await visit(base, CHROME, "198.51.100.4")).total, 3);
    clock += 11 * 3600e3;
    assert.equal((await visit(base)).counted, false, "23:00 WIB, same day");
    clock += 2 * 3600e3;
    const back = await visit(base);
    assert.deepEqual([back.total, back.today, back.counted], [4, 1, true], "01:00 WIB, new day");
    assert.equal((await visit(base)).counted, false);
  }, { visits: memoryStore({ now }), now });
});

test("bots and link previews are not counted", async () => {
  await withServer(async () => {}, async (base) => {
    for (const ua of ["Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Mobile Safari/537.36 Chrome-Lighthouse", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "WhatsApp/2.23.20.0", "curl/8.4.0", ""]) {
      const r = await visit(base, ua);
      assert.equal(r.status, 200);
      assert.equal(r.counted, false, ua);
    }
    assert.equal((await visit(base, CHROME, "203.0.113.7", { "Sec-Purpose": "prefetch" })).counted, false);
    assert.equal((await visit(base)).total, 1);
  }, { visits: memoryStore() });
});

test("visit counter refuses foreign origins and reports a missing store", async () => {
  await withServer(async () => {}, async (base) => {
    assert.equal((await visit(base, CHROME, "1.1.1.1", { Origin: "https://evil.example" })).status, 403);
  }, { visits: memoryStore() });
  await withServer(async () => {}, async (base) => {
    const r = await visit(base);
    assert.deepEqual([r.status, r.code], [503, "unconfigured"]);
  }, { visits: null });
});

test("upstash store sends one atomic script and parses the counts", async () => {
  const calls = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ result: ["42", "7", 1] }), { status: 200 });
  };
  try {
    const store = upstashStore({ url: "https://kv.example", token: "t0k" });
    const r = await store.hit({ id: "abc", day: "2026-12-10", count: true });
    assert.deepEqual(r, { total: 42, today: 7, fresh: true });
    const body = JSON.parse(calls[0].init.body);
    assert.equal(calls[0].init.headers.Authorization, "Bearer t0k");
    assert.deepEqual(body.slice(0, 1).concat(body.slice(2)), ["EVAL", "3", "visit:2026-12-10:abc", "visits:total", "visits:day:2026-12-10", "1", "93600"]);
    assert.equal(upstashStore({ url: "", token: "" }), null);
  } finally {
    globalThis.fetch = real;
  }
});

test("fingerprints hide the address and change with the salt", () => {
  const a = fingerprint("203.0.113.7", CHROME, "s1");
  assert.equal(a, fingerprint("203.0.113.7", CHROME, "s1"));
  assert.notEqual(a, fingerprint("203.0.113.7", CHROME, "s2"));
  assert.ok(!a.includes("203"));
  assert.equal(dayKey(Date.parse("2026-12-10T16:59:00Z")), "2026-12-10");
  assert.equal(dayKey(Date.parse("2026-12-10T17:00:00Z")), "2026-12-11");
});
