"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { expiryReminder, membershipDate } from "@/lib/membership";
import { useAccount } from "./AuthProvider";

export default function MembershipNotice() {
  const { user, membership, transactions, preview } = useAccount();
  const pathname = usePathname();
  const [hidden, setHidden] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const reminder = expiryReminder(membership);
  const day = membership && membershipDate(membership.server_now, false);
  const key = user && reminder ? "gcnote:expiry:" + user.id : null;
  const stamp = key && day ? key + ":" + day : null;

  useEffect(() => {
    const warn = () => setFailed(true);
    window.addEventListener("gcnote:invite-answer-failed", warn);
    return () => window.removeEventListener("gcnote:invite-answer-failed", warn);
  }, []);
  useEffect(() => {
    if (!key) return;
    try { setHidden(localStorage.getItem(key) || ""); } catch { setHidden(""); }
  }, [key]);

  if (decodeURIComponent(pathname).startsWith("/운전면허")) return null;
  if (failed) return <div role="alert" className="flex justify-center gap-4 bg-amber-50 p-3 text-sm text-amber-900">
    초대 진행 상황을 저장하지 못했어요. 다시 채점해 주세요.
    <button className="shrink-0 underline" onClick={() => setFailed(false)}>닫기</button>
  </div>;
  if (preview && pathname !== "/" && !pathname.startsWith("/auth/")) return (
    <aside className="border-b border-blue-100 bg-blue-50 px-4 py-2 text-center text-xs font-medium leading-5 text-blue-900 [word-break:keep-all]">
      요약노트·오답노트는 12월 31일까지 모두 무료예요. <strong>1월 1일부터 통합 이용권이 필요해요.</strong> 기출문제와 해설은 계속 무료예요.
    </aside>
  );
  if (!key || !stamp || hidden === null || hidden === stamp || !membership?.premium_until
    || pathname.startsWith("/auth/") || pathname === "/login") return null;
  const trial = transactions.some(item => item.source === "trial" && item.premium_until === membership.premium_until);
  function dismiss() {
    setHidden(stamp);
    try { if (key && stamp) localStorage.setItem(key, stamp); } catch { /* Session only */ }
  }
  return <aside aria-label="이용권 만료 안내" className="border-b border-rose-100 bg-[#fff4f5]">
    <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 text-sm text-[#81233b]">
      <div className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <strong>{trial ? "무료체험" : "이용권"} 만료 {reminder}</strong>
        <span>{membershipDate(membership.premium_until)}까지 이용할 수 있어요.</span>
        <Link href="/account#invite" className="font-bold underline underline-offset-4" onClick={dismiss}>친구 초대로 7일 연장 →</Link>
      </div>
      <button className="shrink-0 text-xs" onClick={dismiss}>오늘 그만 보기 ×</button>
    </div>
  </aside>;
}
