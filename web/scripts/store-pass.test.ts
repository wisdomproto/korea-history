import assert from "node:assert/strict";
import test from "node:test";
import { parsePass, orderState, type StoreOrder } from "../lib/store-pass";
import { safeReturnPath } from "../lib/membership";

test("store code copy, manual entry, invalid characters and wrong lengths", () => {
  const code = "GCNT-01AB-CD23-4567-EF89";
  for (const input of [code, "gcnt01abcd234567ef89", " gcnt 01AB cd23 4567 ef89 "]) {
    assert.equal(parsePass(input), code);
  }
  for (const input of ["", "1234567890123456", code.slice(0,-1), code+"0", code.replace("1","I")]) {
    assert.equal(parsePass(input), null);
  }
});

test("cancelled order status takes priority over redemption", () => {
  const stamp = "2026-12-28T07:00:00Z";
  const order: StoreOrder = { order_no: "0000000000000000", revision: 1, months: 6, issued_at: stamp,
    reissued_at: null, redeemed_at: null, redeemed_by: null, granted_until: null, cancelled_at: null,
    adjusted_until: null, code: null };
  assert.equal(orderState(order), "등록 대기");
  assert.equal(orderState({ ...order, redeemed_at: stamp }), "등록 완료");
  assert.equal(orderState({ ...order, redeemed_at: stamp, cancelled_at: stamp }), "취소 완료");
  assert.equal(orderState({ ...order, cancelled_at: stamp }), "취소 완료");
});

test("login preserves the code registration destination", () => {
  assert.equal(safeReturnPath("/account#redeem"), "/account#redeem");
  assert.equal(safeReturnPath("//example.test/account#redeem"), "/account");
});
