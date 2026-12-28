import assert from "node:assert/strict";
import test from "node:test";
import { checkPremium } from "../lib/premium-check";

// Simulate the two Supabase responses without changing anyone's subscription.
function responses(user: object, rows: object[], status = 200): typeof fetch {
  return async (url, init) => {
    assert.equal(init?.cache, "no-store");
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer test-session");
    if (String(url).endsWith("/auth/v1/user")) return Response.json(user);
    assert.ok(String(url).endsWith("/rpc/get_membership"));
    assert.equal(init?.method, "POST");
    return Response.json(rows, { status });
  };
}

test("access follows the database at trial expiry and after a renewal or refund", async () => {
  const account = { id: "member" };
  for (const active of [true, false, true, false]) {
    const access = await checkPremium("test-session", responses(account, [{ is_premium: active }]));
    assert.deepEqual(access, active ? { status: 200, member: account.id } : { status: 403, member: null });
  }
});

test("missing, anonymous and incomplete profiles cannot unlock content", async () => {
  assert.equal((await checkPremium()).status, 401);
  const anonymous = responses({ id: "guest", is_anonymous: true }, [{ is_premium: true }]);
  assert.equal((await checkPremium("test-session", anonymous)).status, 403);
  for (const rows of [[], [{}], [{ is_premium: "false" }]]) {
    assert.equal((await checkPremium("test-session", responses({ id: "member" }, rows))).status, 403);
  }
});

test("a rejected session or unavailable membership service never grants access", async () => {
  for (const status of [401, 503]) {
    const response = responses({ id: "member" }, [{ is_premium: true }], status);
    assert.deepEqual(await checkPremium("test-session", response), { status, member: null });
  }
  const offline = async () => { throw new Error("offline"); };
  assert.deepEqual(await checkPremium("test-session", offline), { status: 503, member: null });
});
