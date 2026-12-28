import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../app/api/invite/route";
import { expiryReminder } from "../lib/membership";

test("expiry badge only appears in the last three days", () => {
  for (const days of [366, 7, 4, 3, 2, 1, 0]) {
    const membership = { remaining_days: days, is_premium: days > 0, premium_until: null, server_now: "" };
    assert.equal(expiryReminder(membership), days > 0 && days <= 3 ? "D-" + days : null);
  }
  assert.equal(expiryReminder(null), null);
});

test("only an eligible account grading a real option may record an invitation answer", async t => {
  const env = { ...process.env };
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; process.env = env; });
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test";
  process.env.REFERRAL_SERVER_KEY = "server-test";
  const accepted: string[] = [];
  let solved: number | null = 0;
  globalThis.fetch = async (url, init) => {
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer test-user");
    if (String(url).endsWith("/invite_status")) return Response.json({ solved });
    assert.ok(String(url).endsWith("/record_invite_answer"));
    const body = JSON.parse(String(init?.body));
    assert.deepEqual(Object.keys(body).sort(), ["proof", "question_key"]);
    assert.equal(body.proof, "server-test");
    accepted.push(body.question_key);
    return Response.json(1);
  };
  const send = (id: string | number, choice: number, loggedIn = true) => POST(new Request("https://example.test/api/invite", {
    method: "POST",
    headers: { origin: "https://example.test", "content-type": "application/json", ...(loggedIn ? { authorization: "Bearer test-user" } : {}) },
    body: JSON.stringify({ action: "answer", id, choice, proof: "ignored", user_id: "ignored" }),
  }));
  assert.equal((await send(81001, 1, false)).status, 401);
  assert.equal((await send(81099, 1)).status, 400);
  assert.equal((await send(81001, 5)).status, 200);
  const civil = "cbt:9급-국가직-공무원-행정학개론:cz20250405:1";
  assert.equal((await send(civil, 5)).status, 400);
  assert.equal((await send(civil, 4)).status, 200);
  solved = null;
  assert.equal((await send(81002, 1)).status, 403);
  solved = 10;
  assert.deepEqual(await (await send(81002, 1)).json(), { solved: 10 });
  assert.deepEqual(accepted, ["81001", civil]);
});
