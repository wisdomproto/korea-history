import assert from "node:assert/strict";
import test from "node:test";
import { notebookAccess } from "../lib/premium-check";
import { beforeLaunch, LAUNCH_AT, PREVIEW } from "../lib/launch";

test("public access ends at Seoul midnight regardless of server time zone", () => {
  assert.equal(LAUNCH_AT, Date.parse("2026-12-31T15:00:00Z"));
  assert.equal(beforeLaunch(LAUNCH_AT - 1), true);
  assert.equal(beforeLaunch(LAUNCH_AT), false);
  assert.equal(beforeLaunch(LAUNCH_AT + 1), false);
  assert.equal(beforeLaunch(NaN), false);
});

test("Seoul cutoff blocks guests, requires verified membership and fails closed", async () => {
  const granted = async (url: RequestInfo | URL) =>
    Response.json(String(url).includes("/auth/") ? { id: "account" } : [{ is_premium: true }]);
  assert.deepEqual(await notebookAccess(undefined, LAUNCH_AT - 1), { member: PREVIEW, status: 200 });
  assert.deepEqual(await notebookAccess(undefined, LAUNCH_AT), { member: null, status: 401 });
  assert.deepEqual(await notebookAccess("session", LAUNCH_AT, granted), { member: "account", status: 200 });
  assert.deepEqual(await notebookAccess("session", LAUNCH_AT + 1, async () => Response.error()),
    { member: null, status: 503 });
});
