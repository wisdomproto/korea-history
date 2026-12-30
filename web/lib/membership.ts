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
  purchase_months?: StorePassMonths | null;
  premium_until: string;
  created_at: string;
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
