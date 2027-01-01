"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAccount } from "./AuthProvider";
import { supabase } from "@/lib/supabase";
import { PREVIEW } from "@/lib/launch";
import { syncServerSession } from "@/lib/session-sync";

export type Feature = "요약노트" | "오답노트";

export function PassPrompt({ feature, destination, unavailable = false }: {
  feature: Feature; destination?: string; unavailable?: boolean;
}) {
  const { user, loading, error } = useAccount();
  const path = usePathname();
  const subjectPath = path.match(/^(\/[^/]+\/[^/]+)\/(?:wrong-answers|notes|exam|current)(?:\/|$)/);
  const examPath = path.match(/^(\/[^/]+)\/wrong-answers$/);
  const freeHref = path.startsWith("/civil-notes") ? "/9급-국가직"
    : subjectPath ? subjectPath[1] + "/exam" : examPath ? examPath[1] : "/exam";
  const [next, setNext] = useState(path);
  useEffect(() => { setNext(location.pathname + location.search + location.hash); }, [path]);
  if (loading) return <p role="status" className="my-12 text-center">이용권 확인 중…</p>;
  const retry = unavailable || (user && error);
  const login = "/login?next=" + encodeURIComponent(destination || next);
  const button = "mt-6 block w-full rounded-xl bg-[var(--gc-amber,#245ae5)] py-3.5 font-bold text-white no-underline hover:opacity-90";
  return <section className="mx-auto my-7 max-w-lg rounded-3xl border border-[var(--gc-hairline,#dce5f4)] bg-white p-6 text-center text-[var(--exam-dark,#132647)] shadow-sm sm:my-12 sm:p-9">
    <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[var(--gc-amber-soft,#eaf1ff)] text-[var(--gc-amber,#245ae5)]">
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>
      </svg>
    </span>
    <p className="mt-4 text-sm font-bold text-[var(--gc-amber,#245ae5)]">통합 프리미엄 · {feature}</p>
    <h1 className="mt-2 text-[22px] font-extrabold leading-snug tracking-tight sm:text-2xl">
      {retry ? "이용권을 확인하지 못했어요" : user ? "이용권을 등록하고 이어서 공부하세요" : feature + "는 이용권이 필요해요"}
    </h1>
    <p className="mt-3 text-sm leading-6 text-[#526585] [word-break:keep-all]">
      {retry ? "잠시 후 다시 확인해 주세요. 기출문제와 해설은 계속 이용할 수 있어요."
        : user ? "현재 사용 가능한 이용권이 없어요. 이용권을 등록하거나 친구 초대로 7일을 받을 수 있어요."
        : <>처음 가입하면 한능검·공무원·자격증 전 과목의<br />요약노트와 오답노트를 <strong>7일간 무료</strong>로 이용할 수 있어요.</>}
    </p>
    {retry ? <button onClick={() => location.reload()} className={button}>다시 확인</button> : <>
      <Link href={user ? "/account?next="+encodeURIComponent(destination||next)+"#redeem" : login} className={button}>
        {user ? "스마트스토어 이용권 등록" : "로그인 · 7일 무료체험 시작"}
      </Link>
      {user ? <Link href="/account#invite" className="mt-3 block text-sm font-bold text-[var(--gc-amber,#245ae5)]">친구 초대로 7일 받기</Link>
        : <p className="mt-3 text-xs text-[#526585]">결제 정보 없이 시작하고 자동 결제되지 않아요.</p>}
    </>}
    <Link href={freeHref} className="mt-6 inline-block text-sm font-semibold text-[#526585] underline underline-offset-4">기출문제와 해설은 무료로 보기</Link>
  </section>;
}

// A restored session can be newer than a server response prefetched as a guest.
export default function PremiumGate({ member, feature, children, outline }: {
  member: string | null; feature: Feature; children?: ReactNode; outline?: ReactNode;
}) {
  const { user, membership, loading, preview } = useAccount();
  const router = useRouter();
  const attempted = useRef(false);
  const [failed, setFailed] = useState(false);
  const entitled = Boolean(user && membership?.is_premium);
  const ready = (preview && member === PREVIEW) || (entitled && member === user?.id);
  useEffect(() => {
    if (!entitled || ready) return;
    let cancelled = false;
    const timer = setTimeout(() => setFailed(true), 12000);
    void supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session || !await syncServerSession(session.access_token, true)) {
        if (!cancelled) setFailed(true);
      } else if (!cancelled && !attempted.current) {
        attempted.current = true;
        router.refresh();
      }
    });
    return () => { cancelled = true; clearTimeout(timer); };
  }, [entitled, ready, router]);
  if (ready) return children;
  if (loading || (entitled && !failed)) return <p role="status" className="my-12 text-center text-sm text-slate-500">이용권 확인 중…</p>;
  return <><PassPrompt feature={feature} unavailable={entitled} />{outline}</>;
}
