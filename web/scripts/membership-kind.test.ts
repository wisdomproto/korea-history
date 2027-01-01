import assert from "node:assert/strict";
import test from "node:test";
import { membershipKind, type Membership, type MembershipTransaction } from "../lib/membership";

const record = (id: string, source: MembershipTransaction["source"], created_at: string, premium_until: string,
  source_id = id, purchase_months?: MembershipTransaction["purchase_months"]): MembershipTransaction =>
  ({ id, source, source_id, purchase_months, created_at, premium_until });

const trial = record("trial", "trial", "2026-12-28T06:00:00Z", "2027-01-07T15:00:00Z");
const expired = record("expire", "adjustment", "2027-01-01T13:00:00Z", "2026-12-31T14:59:59.999999Z");
const restored = record("restore", "adjustment", "2027-01-01T14:00:00Z", "2027-01-07T14:59:59.999999Z");
const purchase = record("purchase-a", "purchase", "2027-01-01T13:10:00Z", "2027-04-01T13:10:00Z", "order-a", 3);
const cancel = record("cancel-a", "adjustment", "2027-01-01T13:20:00Z", expired.premium_until, "order-a", 3);

function active(until: string, now = "2027-01-02T00:00:00Z"): Membership {
  return { premium_until: until, server_now: now, is_premium: true, remaining_days: 7 };
}

test("free trial remains free after manual expiration, restoration and a cancelled test purchase", () => {
  assert.equal(membershipKind(active(restored.premium_until), [restored, cancel, purchase, expired, trial]), "trial");
  assert.equal(membershipKind(active(restored.premium_until), [trial, expired, restored]), "trial");
  assert.equal(membershipKind({ ...active(expired.premium_until), is_premium: false }, [trial, expired]), "inactive");
});

test("an actual paid grant survives an administrator date change", () => {
  assert.equal(membershipKind(active(purchase.premium_until), [trial, expired, purchase]), "paid");
  const adjustment = record("extend", "adjustment", "2027-01-01T13:15:00Z", "2027-05-01T14:59:59Z");
  assert.equal(membershipKind(active(adjustment.premium_until), [trial, expired, purchase, adjustment]), "paid");
  assert.equal(membershipKind(active(restored.premium_until), [trial, expired, purchase, cancel, restored]), "trial");
  const legacyPurchase = { ...purchase, purchase_months: null };
  assert.equal(membershipKind(active(legacyPurchase.premium_until), [trial, expired, legacyPurchase]), "paid");
});

test("refunds match their own purchase and another valid purchase remains paid", () => {
  const second = record("purchase-b", "purchase", "2027-01-01T13:12:00Z", "2027-10-01T13:10:00Z", "order-b", 6);
  const firstRefund = record("refund-a", "adjustment", "2027-01-01T13:20:00Z", "2027-07-01T13:12:00Z", "order-a", 3);
  assert.equal(membershipKind(active(firstRefund.premium_until), [firstRefund, second, purchase, expired, trial]), "paid");
  const secondRefund = record("refund-b", "adjustment", "2027-01-01T13:30:00Z", expired.premium_until, "order-b", 6);
  assert.equal(membershipKind(active(restored.premium_until), [trial, expired, purchase, second, firstRefund, secondRefund, restored]), "trial");
});

test("referral extensions are free and a past paid period does not turn a new referral into a purchase", () => {
  const referral = record("invite", "referral", "2027-01-02T00:00:00Z", "2027-04-08T13:10:00Z");
  const history = [trial, expired, purchase, referral];
  assert.equal(membershipKind(active(referral.premium_until, "2027-03-01T00:00:00Z"), history), "paid");
  assert.equal(membershipKind(active(referral.premium_until, "2027-04-02T00:00:00Z"), history), "referral");
  assert.equal(membershipKind(active(referral.premium_until), [trial, referral]), "referral");
  assert.equal(membershipKind(active(restored.premium_until), [restored]), "adjusted");
});

test("calendar month end uses the Korean date and clamps to the destination month", () => {
  const monthEnd = record("month-end", "purchase", "2027-11-30T03:00:00Z", "2028-02-29T03:00:00Z", "order-month", 3);
  const referral = record("invite-later", "referral", "2027-12-01T00:00:00Z", "2028-03-07T03:00:00Z");
  assert.equal(membershipKind(active(referral.premium_until, "2028-02-29T02:59:00Z"), [monthEnd, referral]), "paid");
  assert.equal(membershipKind(active(referral.premium_until, "2028-02-29T03:00:00Z"), [monthEnd, referral]), "referral");
});
