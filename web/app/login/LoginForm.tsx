"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Provider } from "@supabase/supabase-js";
import { useAccount } from "@/components/AuthProvider";
import { safeReturnPath } from "@/lib/membership";
import { supabase } from "@/lib/supabase";
import { HomeIcon, NotebookBuddy } from "@/components/HomeIcons";
import styles from "../account/account.module.css";

const providers: { id: Provider; label: string; symbol: string; style: string }[] = [
  { id: "kakao", label: "카카오로 시작하기", symbol: "●", style: "bg-[#FEE500] text-[#191919] border-[#FEE500]" },
  { id: "google", label: "Google로 시작하기", symbol: "G", style: "bg-white text-[#333] border-[#d6d3cc]" },
];

export default function LoginForm({ next, invite }: { next?: string; invite?: string }) {
  const router = useRouter();
  const { user, preview } = useAccount();
  const destination = safeReturnPath(next);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (user && !invite) router.replace(destination); }, [user, router, destination, invite]);

  async function callbackUrl() {
    const url = new URL("/auth/callback", window.location.origin);
    url.searchParams.set("next", destination);
    if (invite) {
      const response = await fetch("/api/invite", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", code: invite }),
      }).catch(() => null);
      const ticket = response?.ok && (await response.json().catch(() => null))?.ticket;
      if (!ticket) {
        setBusy(false);
        setError(response?.status === 404 || response?.status === 400
          ? "유효하지 않은 초대 링크예요. 친구에게 링크를 다시 요청해 주세요."
          : "초대 링크를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.");
        return null;
      }
      url.searchParams.set("ticket", ticket);
    }
    return url.toString();
  }

  async function social(provider: Provider) {
    setBusy(true); setError(""); setMessage("");
    const redirectTo = await callbackUrl();
    if (!redirectTo) return;
    // Kakao's non-business app only has the profile scopes enabled.
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        ...(provider === "kakao" ? { queryParams: { scope: "profile_image profile_nickname" } } : {}),
      },
    });
    if (error) {
      setError("간편 로그인을 시작할 수 없어요. 잠시 후 다시 시도하거나 이메일로 시작해 주세요.");
      setBusy(false);
    }
  }

  async function emailLogin(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const emailRedirectTo = await callbackUrl();
    if (!emailRedirectTo) return;
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo, shouldCreateUser: true } });
    setBusy(false);
    if (error) setError("로그인 링크를 보내지 못했어요. 이메일 주소를 확인하고 잠시 후 다시 시도해 주세요.");
    else setMessage("로그인 링크를 보냈어요. 이 브라우저에서 이메일 링크를 열어 주세요.");
  }

  if (invite && user) return <section className={`${styles.surface} ${styles.card} mx-auto my-10 max-w-md p-8 text-center`}>
    <h1 className="text-2xl font-extrabold">이미 로그인했어요</h1>
    <p className="mt-3 text-sm text-[var(--gc-subtle)]">초대 링크는 처음 가입하는 친구만 사용할 수 있어요.</p>
    <Link href="/account#invite" className="mt-6 inline-block rounded-xl bg-[#245ae5] px-5 py-3 text-sm font-bold text-white">내 초대 링크 보기</Link>
  </section>;
  return <div className={`${styles.surface} ${styles.login}`}>
    <section className={styles.intro}>
      <div className="float-right ml-1 w-[72px] min-[375px]:w-[86px] min-[900px]:w-[112px]">
        <NotebookBuddy theme="history" />
      </div>
      <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-sm font-bold text-[var(--gc-amber)]">{preview ? "지금 가입하면 1월 1일부터 7일 무료" : "첫 가입 7일 무료"}</span>
      <h2>{invite ? <>친구가 기출노트에<br />초대했어요!</> : <>오늘도 기출노트로<br />한 걸음 더.</>}</h2>
      <p>{invite ? <>{preview ? "지금 가입하면 1월 1일부터 7일간 무료예요." : "가입하면 7일간 무료로 이용할 수 있어요."}<br />로그인하고 서로 다른 기출문제 10개를 채점하면 초대한 친구도 7일을 받아요.</> : <>한능검부터 공무원, 자격증까지.<br />하나의 계정으로 공부하고 복습하세요.</>}</p>
      <ul className={styles.benefits}>
        <li><span><HomeIcon name="quiz" /></span>기출문제 무료 풀이</li>
        <li><span><HomeIcon name="note" /></span>전 과목 요약노트</li>
        <li><span><HomeIcon name="book" /></span>나만의 오답노트</li>
        <li><span><HomeIcon name="grid" /></span>전 시험 통합 이용권</li>
      </ul>
    </section>
    <section className={styles.form}>
    <h1>기출노트 시작하기</h1>
    <p>{preview ? "12월 31일까지 모두 무료, 첫 가입 체험은 1월 1일부터 7일간 적용돼요." : "간편 로그인으로 가입하고 학습을 시작하세요."}</p>
    <div className="mt-7 space-y-3">
      {providers.map(provider => <button key={provider.id} type="button" disabled={busy} onClick={() => void social(provider.id)} className={`${styles.provider} ${provider.style}`}><span aria-hidden="true">{provider.symbol}</span>{provider.label}</button>)}
    </div>
    <div className="my-6 flex items-center gap-3 text-xs text-[var(--gc-subtle)]"><span className="h-px flex-1 bg-[var(--gc-hairline)]" />이메일로 시작<span className="h-px flex-1 bg-[var(--gc-hairline)]" /></div>
    <form onSubmit={emailLogin} className="space-y-3">
      <label className="block text-sm font-medium" htmlFor="email">이메일</label>
      <input id="email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="example@email.com" className="w-full rounded-lg border border-[var(--gc-hairline)] bg-white p-3 text-sm" />
      <button disabled={busy} className="w-full rounded-xl bg-[var(--gc-amber)] py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? "처리 중…" : "로그인 링크 받기"}</button>
    </form>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error} {invite && <Link className="underline" href="/login">초대 없이 로그인</Link>}</p>}
    {message && <p role="status" className="mt-3 text-sm text-green-800">{message}</p>}
    <p className="mt-5 text-center text-xs leading-relaxed text-[var(--gc-subtle)]">처음 이용하면 가입이 완료되고 7일 혜택이 지급됩니다.<br />계속하면 <Link className="underline" href="/terms">이용약관</Link> 및 <Link className="underline" href="/privacy">개인정보처리방침</Link>에 동의합니다.</p>
    </section>
  </div>;
}
