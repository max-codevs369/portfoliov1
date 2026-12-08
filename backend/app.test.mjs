import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./app.js";

async function withServer(send, fn) {
  const server = createApp({ send }).listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base);
  } finally {
    server.close();
  }
}

const post = (base, body) =>
  fetch(`${base}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("health responds", async () => {
  await withServer(async () => {}, async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).ok, true);
  });
});

test("valid message is delivered", async () => {
  const sent = [];
  await withServer(async (m) => sent.push(m), async (base) => {
    const res = await post(base, { name: "Budi", email: "budi@example.com", message: "Halo, mau tanya proyek." });
    assert.equal(res.status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].email, "budi@example.com");
  });
});

test("invalid input is rejected", async () => {
  await withServer(async () => {}, async (base) => {
    assert.equal((await post(base, { name: "B", email: "budi@example.com", message: "Halo panjang sekali" })).status, 422);
    assert.equal((await post(base, { name: "Budi", email: "bukan-email", message: "Halo panjang sekali" })).status, 422);
    assert.equal((await post(base, { name: "Budi", email: "budi@example.com", message: "pendek" })).status, 422);
  });
});

test("honeypot is silently accepted without sending", async () => {
  const sent = [];
  await withServer(async (m) => sent.push(m), async (base) => {
    const res = await post(base, { name: "Bot", email: "bot@example.com", message: "spam spam spam", website: "http://spam" });
    assert.equal(res.status, 200);
    assert.equal(sent.length, 0);
  });
});

test("rate limit kicks in after five messages", async () => {
  await withServer(async () => {}, async (base) => {
    const body = { name: "Budi", email: "budi@example.com", message: "Halo, mau tanya proyek." };
    for (let i = 0; i < 5; i++) assert.equal((await post(base, body)).status, 200);
    assert.equal((await post(base, body)).status, 429);
  });
});

test("delivery failure returns 502", async () => {
  await withServer(async () => { throw new Error("down"); }, async (base) => {
    const res = await post(base, { name: "Budi", email: "budi2@example.com", message: "Halo, mau tanya proyek." });
    assert.equal(res.status, 502);
  });
});

test("unknown api route is 404 json", async () => {
  await withServer(async () => {}, async (base) => {
    const res = await fetch(`${base}/api/nope`);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).ok, false);
  });
});
