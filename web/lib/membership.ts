import type { StorePassMonths } from "./store-pass";

export interface Membership {
  premium_until: string | null;
  is_premium: boolean;
  remaining_days: number;
  server_now: string;
}

export interface MembershipTransaction {
  id: string;
  source: "trial" | "referral" | "purchase" | "adjustment";
  source_id?: string;
  purchase_months?: StorePassMonths | null;
  premium_until: string;
  created_at: string;
}

export type MembershipKind = "inactive" | "trial" | "referral" | "paid" | "adjusted";

// Store passes add calendar months in Korea, including month-end clamping.
function addStoreMonths(base: number, months: StorePassMonths): number {
  const koreaOffset = 9 * 60 * 60 * 1000;
  const date = new Date(base + koreaOffset);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.getTime() - koreaOffset;
}

/** Display the source of active access independently of the server's authorization decision. */
export function membershipKind(membership: Membership | null, transactions: MembershipTransaction[]): MembershipKind {
  if (!membership?.is_premium) return "inactive";

  const cancelled = new Set(transactions
    .filter(item => item.source === "adjustment" && item.purchase_months && item.source_id)
    .map(item => item.source_id));
  const ordered = [...transactions].sort((a, b) =>
    Date.parse(a.created_at) - Date.parse(b.created_at) || a.id.localeCompare(b.id));
  let expiry = -Infinity;
  let paidUntil = -Infinity;
  let latestGrant: MembershipKind = "adjusted";
  let freeGrant: MembershipKind = "adjusted";

  for (const item of ordered) {
    const grantedAt = Date.parse(item.created_at);
    if (item.source === "purchase") {
      if (cancelled.has(item.source_id)) continue;
      expiry = item.purchase_months
        ? addStoreMonths(Math.max(expiry, grantedAt), item.purchase_months)
        : Date.parse(item.premium_until);
      paidUntil = expiry;
      latestGrant = "paid";
    } else if (item.source === "referral") {
      expiry = Math.max(expiry, grantedAt) + 7 * 86_400_000;
      latestGrant = freeGrant = "referral";
    } else if (item.source === "trial") {
      expiry = Date.parse(item.premium_until);
      latestGrant = freeGrant = "trial";
      paidUntil = -Infinity;
    } else if (!item.purchase_months) {
      // An administrator changes the duration of the existing grant, not its source.
      expiry = Date.parse(item.premium_until);
      paidUntil = latestGrant === "paid" ? expiry : Math.min(paidUntil, expiry);
    }
  }

  return paidUntil > Date.parse(membership.server_now) ? "paid" : freeGrant;
}

export function expiryReminder(membership: Membership | null) {
  const days = membership?.remaining_days;
  return membership?.is_premium && days && days > 0 && days <= 3 ? `D-${days}` : null;
}

export function accountProvider(provider: string | undefined) {
  if (provider === "kakao") return "카카오";
  if (provider === "google") return "Google";
  if (provider === "email") return "이메일";
  return "기출노트";
}

export const loginNoticeKey = "gcnote:login-complete";

export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || /^\/[\/\\]/.test(value) || /[\\\x00-\x1f]/.test(value)) return "/account";
  const parsed = new URL(value, "https://gcnote.co.kr");
  if (parsed.origin !== "https://gcnote.co.kr" || ["/login", "/auth/callback"].includes(parsed.pathname)) return "/account";
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function membershipDate(value: string, includeTime = true): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric",
    ...(includeTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(new Date(value));
}
