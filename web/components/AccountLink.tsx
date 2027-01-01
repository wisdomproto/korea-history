"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAccount } from "./AuthProvider";
import { HomeIcon } from "./HomeIcons";
import { expiryReminder } from "@/lib/membership";

export default function AccountLink() {
  const { user, membership, loading, unread } = useAccount();
  const pathname = usePathname();
  const router = useRouter();
  const reminder = expiryReminder(membership);
  if (!user && loading) return <span className="w-14 shrink-0" />;
  if (!user) return <Link href={pathname === "/login" || pathname.startsWith("/invite/") ? pathname : `/login?next=${encodeURIComponent(pathname)}`} aria-label="로그인 및 회원가입"
    onNavigate={event=>{if(pathname!=="/login"&&!pathname.startsWith("/invite/")){event.preventDefault();router.push("/login?next="+encodeURIComponent(location.pathname+location.search+location.hash));}}}
    className="shrink-0 rounded-full border border-[var(--gc-amber)] px-2.5 py-1.5 text-xs font-bold text-[var(--gc-amber)] no-underline sm:px-3 sm:text-sm whitespace-nowrap">
    로그인
  </Link>;
  return <Link href={unread ? "/account#inbox" : "/account"} aria-current={pathname === "/account" ? "page" : undefined}
    className="relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--gc-amber-soft)] px-2.5 py-2 text-xs font-bold text-[var(--gc-amber)] no-underline sm:px-3 sm:text-sm">
    <span className="max-[360px]:hidden"><HomeIcon name="person" /></span>내 계정
    {unread > 0 && <span role="status" title={`읽지 않은 메시지 ${unread}개`} className="absolute -left-2 -top-2.5 min-w-5 rounded-full bg-[#e11d48] px-1 py-0.5 text-center text-[11px] font-extrabold leading-4 text-white shadow-sm ring-2 ring-white">
      <span className="sr-only">읽지 않은 메시지 {unread}개</span><span aria-hidden>{unread > 99 ? "99+" : unread}</span>
    </span>}
    {reminder && <span role="status" className="absolute -right-1 -top-2.5 rounded-full bg-[#e11d48] px-1.5 py-0.5 text-[10px] font-extrabold leading-3 text-white shadow-sm ring-2 ring-white sm:text-[11px] sm:leading-4">
      <span className="sr-only">이용권 만료 </span>{reminder}
    </span>}
  </Link>;
}
