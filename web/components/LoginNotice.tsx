"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { loginNoticeKey } from "@/lib/membership";

export default function LoginNotice({ user }: { user: User | null }) {
  const [notice, setNotice] = useState<"expired" | "success" | null>(null);
  const userId = user?.id;

  useEffect(() => {
    // An expired OAuth state can send the browser to the site root instead of /auth/callback.
    const url = new URL(window.location.href);
    if (url.pathname === "/" && url.searchParams.get("error_code") === "bad_oauth_state") {
      setNotice("expired");
      for (const key of ["error", "error_code", "error_description"]) url.searchParams.delete(key);
      window.history.replaceState(window.history.state, "", url);
      return;
    }
    if (!userId) return;
    try {
      const completed = sessionStorage.getItem(loginNoticeKey);
      sessionStorage.removeItem(loginNoticeKey);
      if (completed === userId) setNotice("success");
    } catch { /* Session storage is optional. */ }
  }, [userId]);

  useEffect(() => {
    if (notice !== "success") return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!notice || (notice === "success" && !user)) return null;
  const success = notice === "success";
  return <div className="fixed inset-x-3 top-20 z-[100] mx-auto flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl bg-[#132647] py-3 pl-4 pr-2 text-sm font-semibold text-white shadow-xl">
    <span className={success ? "text-emerald-300" : "text-orange-300"} aria-hidden="true">{success ? "✓" : "!"}</span>
    <span role={success ? "status" : "alert"}>{success ? "로그인했어요." : "로그인 요청이 만료됐어요."}</span>
    <Link href={success ? "/account" : "/login"} className="whitespace-nowrap text-[#b6d6ff] underline underline-offset-4" onClick={() => setNotice(null)}>
      {success ? "내 정보" : "다시 로그인"}
    </Link>
    <button aria-label="로그인 안내 닫기" onClick={() => setNotice(null)} className="size-7 text-lg">×</button>
  </div>;
}
