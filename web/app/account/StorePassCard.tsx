"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAccount } from "@/components/AuthProvider";
import { accountProvider, membershipDate } from "@/lib/membership";
import { parsePass, storeError, type PassPreview } from "@/lib/store-pass";
import { supabase } from "@/lib/supabase";
import styles from "./account.module.css";

export default function StorePassCard({continueHref}:{continueHref?:string}) {
  const { user } = useAccount();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<PassPreview | null>(null);
  const uid = user?.id;

  useEffect(() => {
    if (location.hash === "#redeem") document.getElementById("redeem")?.scrollIntoView();
  }, [uid]);

  async function redeem(event: FormEvent) {
    event.preventDefault();
    if (busy || !uid || preview?.applied) return;
    const code = parsePass(value);
    if (!code) {
      setError("GCNT로 시작하는 20자리 코드를 입력해 주세요.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data, error } = await supabase.rpc("store_redeem", {
        pass_code: code, apply_pass: Boolean(preview), account_id: uid,
      });
      if (error || !data || data.error) {
        setError(storeError(data?.error));
        setPreview(null);
        if (preview || data?.error === "already") window.dispatchEvent(new Event("gcnote:refresh-account"));
        return;
      }
      setPreview(data);
      setValue(data.applied ? "" : code);
      if (data.applied) window.dispatchEvent(new Event("gcnote:refresh-account"));
    } catch {
      setError(storeError("network"));
      setPreview(null);
      window.dispatchEvent(new Event("gcnote:refresh-account"));
    } finally { setBusy(false); }
  }

  const step=preview?.applied?3:preview?2:1;
  return <section id="redeem" className={`${styles.card} ${styles.section} ${styles.redeem}`} aria-labelledby="redeem-title">
    <div className={styles.sectionHeading}>
      <span className={styles.sectionIcon}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z"/><path d="M15 6v2m0 3v2m0 3v2"/></svg></span>
      <div><h2 id="redeem-title">이용권 등록</h2><p>스마트스토어에서 받은 통합 이용권 코드</p></div>
    </div>
    <ol className={styles.steps} aria-label="이용권 등록 단계">{["코드 확인","계정 확인","등록 완료"].map((label,index)=><li key={label} data-complete={step>index+1} aria-current={step===index+1?"step":undefined}><span>{step>index+1?"✓":index+1}</span>{label}</li>)}</ol>
    {preview?.applied ? <div role="status" className={styles.successPanel}>
      <h3>통합 이용권 {preview.months}개월 등록 완료</h3><p>{membershipDate(preview.premium_until)}까지 전 과목을 이용할 수 있어요.</p>
      <div className={styles.formActions}><Link href={continueHref??"/"} className={styles.action}>{continueHref?"이어서 공부하기":"학습 시작하기"} →</Link><button onClick={() => setPreview(null)} className={styles.secondary}>다른 코드 등록</button></div>
    </div> : <form onSubmit={redeem} className={styles.formFields}>
      <label htmlFor="pass-code">이용권 코드</label>
      <div className={styles.codeRow}>
        <input id="pass-code" required maxLength={80} value={value} disabled={busy} readOnly={!!preview} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="GCNT-XXXX-XXXX-XXXX-XXXX" className={`${styles.input} ${styles.code}`} onChange={event => {setValue(event.target.value);setError("");}}/>
        {!preview && <button disabled={busy} className={styles.action}>{busy ? "확인 중…" : "코드 확인"}</button>}
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {preview ? <div className={styles.confirmPanel}>
        <h3>통합 프리미엄 +{preview.months}개월</h3>
        <dl><div><dt>등록 계정</dt><dd>{accountProvider(user?.app_metadata.provider)} {user?.email}</dd></div><div><dt>예상 만료일</dt><dd>{membershipDate(preview.premium_until)}</dd></div></dl>
        <p>등록한 코드는 다른 계정에서 사용할 수 없어요.</p>
        <div className={styles.formActions}><button disabled={busy} className={styles.action}>{busy ? "등록 중…" : "이 계정에 등록"}</button><button type="button" disabled={busy} className={styles.secondary} onClick={()=>setPreview(null)}>취소</button></div>
      </div> : <p className={styles.muted}>3·6·12개월 이용권을 등록할 수 있어요. 남은 기간에 더해지며 만료된 경우 등록일부터 시작합니다.</p>}
    </form>}
  </section>;
}
