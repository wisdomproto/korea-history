"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/AuthProvider";
import { accountProvider, expiryReminder, membershipDate } from "@/lib/membership";
import { HomeIcon, NotebookBuddy } from "@/components/HomeIcons";
import { supabase } from "@/lib/supabase";
import styles from "./account.module.css";
import InviteCard from "./InviteCard";
import StorePassCard from "./StorePassCard";
import Inbox from "./Inbox";
import { syncServerSession } from "@/lib/session-sync";

const sourceLabels = { trial: "최초 가입 무료체험", referral: "친구 초대", purchase: "스마트스토어 구매", adjustment: "이용권 조정" };

export default function Account() {
  const { user, membership, transactions, loading, error, preview } = useAccount();
  const [signOutError, setSignOutError] = useState(false);
  const [registration, setRegistration] = useState(false);
  useEffect(() => { setRegistration(location.hash === "#redeem"); }, []);
  async function signOut() {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) setSignOutError(true);
    else {
      await syncServerSession(null);
      window.location.replace("/");
    }
  }
  if (loading) return <p role="status" className={`${styles.surface} my-16 text-center text-[var(--gc-subtle)]`}>이용권 확인 중…</p>;
  if (!user) return <div className={`${styles.surface} my-16 text-center`}>
    <h1 className="text-2xl font-bold">{registration ? "스마트스토어 이용권 등록" : "내 정보"}</h1>
    <p className="my-5 text-[var(--gc-subtle)]">{registration ? "이용권을 등록할 계정으로 로그인해 주세요." : "로그인하면 계정과 이용권을 확인할 수 있어요."}</p>
    <Link href={registration ? "/login?next=%2Faccount%23redeem" : "/login?next=/account"} className="inline-block rounded-lg bg-[var(--gc-amber)] px-5 py-3 font-bold text-white">로그인</Link>
  </div>;
  const provider = accountProvider(user.app_metadata.provider);
  const name = [user.user_metadata.full_name, user.user_metadata.name, user.user_metadata.nickname]
    .find((value): value is string => typeof value === "string" && Boolean(value.trim()));
  const isTrial = membership?.is_premium && transactions.some(item =>
    item.source === "trial" && item.premium_until === membership.premium_until);
  const reminder = expiryReminder(membership);
  return <div className={`${styles.surface} mx-auto max-w-2xl space-y-4 py-3 sm:py-6`}>
    <div className="flex items-center justify-between gap-3">
      <h1 className="text-3xl font-extrabold tracking-tight">내 정보</h1>
      <button onClick={() => void signOut()} className="rounded-lg border border-[var(--gc-hairline)] bg-white px-4 py-2 text-sm font-medium text-[var(--gc-subtle)] hover:text-[var(--gc-amber)]">로그아웃</button>
    </div>
    {signOutError && <p role="alert" className="text-sm text-red-700">로그아웃에 실패했어요. 다시 시도해 주세요.</p>}
    <section className={`${styles.card} flex items-center gap-3 p-5 sm:gap-4 sm:px-7`}>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#ebf2ff] text-[#245ae5] [&>svg]:size-6"><HomeIcon name="person" /></span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="break-all text-lg font-bold">{name || `${provider} 계정`}</h2>
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800"><span className="size-1.5 rounded-full bg-emerald-600" />로그인 중</span>
        </div>
        <p className="mt-1 break-all text-sm text-[var(--gc-subtle)]">
          {name && <>{provider} 로그인 · </>}{user.email && <>{user.email} · </>}
          {membershipDate(user.created_at, false)} 가입
        </p>
      </div>
    </section>
    <Inbox key={user.id} userId={user.id} />
    <section className={`${styles.card} ${styles.membership} flex items-center justify-between p-5 sm:p-7`}>
      <div>
        <h2 className="text-sm font-bold text-[#395883]">통합 이용권</h2>
        {error ? <p role="alert" className="mt-3 text-sm text-red-700">이용권 정보를 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p> : <>
          <h3 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {preview && isTrial ? "1월 1일부터 7일 무료체험" : membership?.is_premium ? <>{isTrial ? "무료체험" : "프리미엄"} <span className={reminder ? "text-orange-700" : "text-[#245ae5]"}>{membership.remaining_days}일 남음</span></> : "일반 회원"}
          </h3>
          <p className="mt-2 text-sm font-medium text-[#395883]">{membership?.premium_until
            ? `${membershipDate(membership.premium_until)}${membership.is_premium ? "까지" : " 만료"}`
            : "현재 이용 중인 프리미엄 이용권이 없어요."}</p>
          <p className="mt-4 text-sm">한능검 · 공무원 · 기타 자격증 전 과목</p>
        </>}
      </div>
      <div className="hidden w-48 sm:block"><NotebookBuddy /></div>
    </section>
    <StorePassCard key={user.id} />
    <InviteCard />
    <section className={`${styles.card} p-5 sm:p-7`}>
      <h2 className="mb-4 text-xl font-bold">이용권 내역</h2>
      {transactions.length ? <ul className="divide-y divide-[var(--gc-hairline)]">{transactions.map(item =>
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div><p className="font-semibold">{item.source === "adjustment" && item.purchase_months ? "스마트스토어 구매 취소" : sourceLabels[item.source]}</p><p className="text-xs text-[var(--gc-subtle)]">{membershipDate(item.created_at)}</p></div>
          <span className="text-sm font-bold text-[var(--gc-amber)]">{item.purchase_months ? `${item.source === "adjustment" ? "−" : "+"}${item.purchase_months}개월` : item.source === "trial" || item.source === "referral" ? "+7일" : `${membershipDate(item.premium_until)}까지`}</span>
        </li>)}</ul> : <p className="text-sm text-[var(--gc-subtle)]">{error ? "이용권 내역을 확인할 수 없어요." : "아직 지급된 이용권 내역이 없어요."}</p>}
    </section>
    <div className="grid grid-cols-2 gap-3 text-center text-sm font-bold">
      <Link href="/my-record" className="rounded-xl border border-[var(--gc-hairline)] bg-white py-3 text-[var(--gc-amber)]">내 학습 기록</Link>
      <Link href="/exam" className="rounded-xl bg-[var(--gc-amber)] py-3 text-white">기출문제 풀기</Link>
    </div>
  </div>;
}
