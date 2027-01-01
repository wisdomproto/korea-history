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

const providers: { id: Provider; label: string; style: string }[] = [
  { id: "kakao", label: "카카오로 시작하기", style: "bg-[#FEE500] text-[#191919] border-[#FEE500]" },
  { id: "google", label: "Google로 시작하기", style: "bg-white text-[#333] border-[#d6d3cc]" },
];

export default function LoginForm({ next, invite }: { next?: string; invite?: string }) {
  const router = useRouter();
  const { user, preview } = useAccount();
  const destination = safeReturnPath(next);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<string|null>(null);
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
        setBusy(null);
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
    setBusy(provider); setError(""); setMessage("");
    try {
      const redirectTo = await callbackUrl();
      if (!redirectTo) return;
      const { error } = await supabase.auth.signInWithOAuth({
        provider, options: {redirectTo, ...(provider === "kakao" ? {queryParams:{scope:"profile_image profile_nickname"}} : {})},
      });
      if (error) throw error;
    } catch {
      setError("간편 로그인을 시작할 수 없어요. 잠시 후 다시 시도하거나 이메일로 시작해 주세요.");
      setBusy(null);
    }
  }

  async function emailLogin(event: FormEvent) {
    event.preventDefault(); setBusy("email"); setError(""); setMessage("");
    try {
      const emailRedirectTo = await callbackUrl();
      if (!emailRedirectTo) return;
      const { error } = await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo,shouldCreateUser:true}});
      if (error) throw error;
      setMessage("로그인 링크를 보냈어요. 이 브라우저에서 이메일 링크를 열어 주세요.");
    } catch {
      setError("로그인 링크를 보내지 못했어요. 이메일 주소를 확인하고 잠시 후 다시 시도해 주세요.");
    } finally {setBusy(null)}
  }

  if (invite && user) return <section className={`${styles.surface} ${styles.card} mx-auto my-10 max-w-md p-8 text-center`}>
    <h1 className="text-2xl font-extrabold">이미 로그인했어요</h1>
    <p className="mt-3 text-sm text-[var(--gc-subtle)]">초대 링크는 처음 가입하는 친구만 사용할 수 있어요.</p>
    <Link href="/account#invite" className="mt-6 inline-block rounded-xl bg-[#245ae5] px-5 py-3 text-sm font-bold text-white">내 초대 링크 보기</Link>
  </section>;
  return <div className={`${styles.surface} ${styles.login}`}>
    <section className={`${styles.card} ${styles.form}`}>
      <header className={styles.loginHeading}>
        <span className={styles.eyebrow}>기출노트 계정</span>
        <h1>로그인 · 회원가입</h1>
        <p>한 번의 로그인으로 모든 시험의 학습을 이어가세요.</p>
      </header>
      <div className={styles.providers}>
        {providers.map(provider => <button key={provider.id} type="button" disabled={!!busy} onClick={() => void social(provider.id)} className={`${styles.provider} ${provider.style}`}><span aria-hidden="true" className={provider.id==="kakao"?styles.kakaoSymbol:styles.googleSymbol}>{provider.id==="kakao"?<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="M12 3C6.48 3 2 6.36 2 10.5c0 2.67 1.86 5 4.66 6.32l-.95 3.53c-.08.3.26.54.5.37l4.16-2.79c.53.05 1.08.07 1.63.07 5.52 0 10-3.36 10-7.5S17.52 3 12 3Z"/></svg>:"G"}</span>{busy===provider.id?"로그인 연결 중…":provider.label}</button>)}
      </div>
      <div className={styles.divider}><span/>이메일 로그인<span/></div>
      <form onSubmit={emailLogin} className={styles.formFields}>
        <label htmlFor="email">이메일 주소</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="example@email.com" className={styles.input} disabled={!!busy} />
        <button disabled={!!busy} className={styles.action}>{busy==="email" ? "로그인 링크 보내는 중…" : "로그인 링크 받기"}</button>
      </form>
      {error && <p role="alert" className={styles.error}>{error} {invite && <Link className="underline" href="/login">초대 없이 로그인</Link>}</p>}
      {message && <p role="status" className={styles.success}>{message}</p>}
      <div className={styles.loginNote}>
        <p>처음 로그인하면 회원가입과 7일 무료체험이 시작돼요.</p>
        <p>계속하면 <Link href="/terms">이용약관</Link> 및 <Link href="/privacy">개인정보처리방침</Link>에 동의합니다.</p>
      </div>
    </section>
    <section className={styles.intro}>
      <div className={styles.loginArt}><NotebookBuddy theme="history"/></div>
      <span className={styles.badge}>{preview ? "1월 1일부터 7일 무료" : "첫 가입 7일 무료체험"}</span>
      <h2>{invite ? "친구가 기출노트에 초대했어요!" : "한 계정으로 전 과목 학습"}</h2>
      <p>{invite ? "가입 후 서로 다른 기출문제 10개를 채점하면 초대한 친구도 7일을 받아요." : "한능검부터 공무원, 자격증까지 기출문제와 학습 자료를 이용하세요."}</p>
      <ul className={styles.benefits}>
        <li><span><HomeIcon name="quiz" /></span>기출문제 무료 풀이</li>
        <li><span><HomeIcon name="note" /></span>전 과목 요약노트</li>
        <li><span><HomeIcon name="pencil" /></span>빈칸 도전</li>
        <li><span><HomeIcon name="book" /></span>오답노트 및 학습 기록</li>
      </ul>
      <p className={styles.trialNote}>결제 정보 없이 체험하며 자동 결제되지 않아요.</p>
    </section>
  </div>;
}
