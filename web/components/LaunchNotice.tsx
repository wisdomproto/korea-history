"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LAUNCH_AT } from "@/lib/launch";
import { PDF_STORE_URL, PDF_BUNDLE, PDF_PRICE } from "@/lib/pdf-offer";
import { useAccount } from "./AuthProvider";
import styles from "./LaunchNotice.module.css";

const noticeKey = "gcnote.notice.membership.2027-01";
const noticeEnd = LAUNCH_AT + 7 * 86_400_000;

export default function LaunchNotice() {
  const { user, preview } = useAccount();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      const remaining = noticeEnd - Date.now();
      setActive(remaining > 0);
      if (remaining > 0) timer = setTimeout(refresh, Math.min(remaining, 86_400_000));
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (!active || !el) return;
    try {
      if (localStorage.getItem(noticeKey) || sessionStorage.getItem(noticeKey)) return;
    } catch { /* Show the notice when storage is unavailable. */ }
    el.showModal();
    return () => el.close();
  }, [active]);

  function close(permanent = false) {
    try {
      (permanent ? localStorage : sessionStorage).setItem(noticeKey, "1");
    } catch { /* The dialog can still be dismissed. */ }
    dialog.current?.close();
  }

  if (!active) return null;
  return <>
    <button type="button" className={styles.reopen} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <span>공지</span>1월 1일 요약노트·오답노트 유료 전환 안내
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="m6 3 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="launch-heading"
      onCancel={() => close()} onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div>
        <div className={styles.hero}>
          <button type="button" className={styles.close} aria-label="유료 전환 안내 닫기" onClick={() => close()}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="m3 3 12 12M15 3 3 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
          <p>2027년 1월 1일부터</p>
          <h2 id="launch-heading">요약노트와 오답노트가<br/>{preview ? "유료로 전환돼요" : "유료로 전환됐어요"}</h2>
          <img src="/brand/noti-win.webp" alt="" width="130" height="130" />
        </div>
        <div className={styles.body}>
          <div className={styles.row}>
            <span>계속 무료</span>
            <div><strong>전 회차 기출문제와 해설</strong>
              <p>로그인 없이 계속 이용할 수 있어요.</p></div>
          </div>
          <div className={styles.row}>
            <span>7일 무료</span>
            <div><strong>첫 가입 시 통합 이용권 체험</strong>
              <p>{preview ? "12월 31일까지 모두 무료예요. 미리 가입하면 1월 1일부터 7일 무료예요." : "기존 회원은 1월 1일부터, 새 회원은 가입일부터 7일간 무료예요."}</p></div>
          </div>
          <div className={`${styles.row} ${styles.invite}`}>
            <span>한 명당</span>
            <div>
              <Link href={user ? "/account#invite" : "/login?next=%2Faccount%23invite"} onClick={() => close()}>
                <strong>친구 초대로 7일 무료 연장</strong> <span aria-hidden="true">→</span>
              </Link>
              <p>친구가 내 링크로 처음 가입하고 서로 다른 기출문제 10개를 채점하면 내 이용권이 7일 늘어나요.</p>
            </div>
          </div>
          <div className={styles.prices}>
            <strong>전 과목 통합 이용권</strong>
            <div><span>6개월 <b>9,900원</b></span><span>12개월 <b>14,900원</b></span></div>
            <a className={styles.bundle} href={PDF_STORE_URL} target="_blank" rel="noopener noreferrer"
              aria-label={`한능검 심화 ${PDF_BUNDLE} ${PDF_PRICE}, 스마트스토어에서 보기 (새 창)`}>
              {PDF_BUNDLE} <b>{PDF_PRICE}</b> <i aria-hidden="true">↗</i>
            </a>
            <p>무료체험이 끝나도 자동으로 결제되지 않아요.</p>
          </div>
          <div className={styles.actions}>
            <Link href="/exam" onClick={() => close()}>무료 기출 풀기</Link>
            <Link href={user ? "/account" : "/login?next=%2Faccount"} onClick={() => close()}>{user ? "내 이용권 확인" : "로그인 · 회원가입"}</Link>
          </div>
          <div className={styles.footer}>
            <button type="button" onClick={() => close(true)}>다시 보지 않기</button>
            <button type="button" onClick={() => close()}>닫기</button>
          </div>
        </div>
      </div>
    </dialog>
  </>;
}
