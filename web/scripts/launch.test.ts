import assert from "node:assert/strict";
import test from "node:test";
import { beforeLaunch, LAUNCH_AT } from "../lib/launch";

test("public access ends at Seoul midnight regardless of server time zone", () => {
  assert.equal(LAUNCH_AT, Date.parse("2026-12-31T15:00:00Z"));
  assert.equal(beforeLaunch(LAUNCH_AT - 1), true);
  assert.equal(beforeLaunch(LAUNCH_AT), false);
  assert.equal(beforeLaunch(LAUNCH_AT + 1), false);
  assert.equal(beforeLaunch(NaN), false);
});
