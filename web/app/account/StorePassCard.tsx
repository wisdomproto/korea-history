"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useAccount } from "@/components/AuthProvider";
import { accountProvider, membershipDate } from "@/lib/membership";
import { parsePass, storeError, type PassPreview } from "@/lib/store-pass";
import { supabase } from "@/lib/supabase";
import styles from "./account.module.css";

export default function StorePassCard() {
  const { user } = useAccount();
  const [operator, setOperator] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<PassPreview | null>(null);
  const uid = user?.id;

  useEffect(() => {
    let active = true;
    if (location.hash === "#redeem") document.getElementById("redeem")?.scrollIntoView();
    void supabase.rpc("store_operator").then(({ data }) => { if (active) setOperator(data === true); });
    return () => { active = false; };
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

  return <section id="redeem" className={`${styles.card} scroll-mt-36 p-5 sm:p-7`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-xl font-extrabold">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#245ae5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z"/><path d="M15 6v2m0 3v2m0 3v2"/>
        </svg>
        이용권 등록
      </h2>
      {operator && <div className="flex flex-wrap gap-2">
        <Link href="/admin/members" className="rounded-lg bg-[#ebf2ff] px-3 py-2 text-xs font-bold text-[#245ae5]">회원 관리 →</Link>
        <Link href="/admin/passes" className="rounded-lg bg-[#ebf2ff] px-3 py-2 text-xs font-bold text-[#245ae5]">발급 관리 →</Link>
      </div>}
    </div>
    {preview?.applied ? <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
      <strong>통합 이용권 {preview.months}개월을 등록했어요.</strong>
      <p className="mt-1">{membershipDate(preview.premium_until)}까지 전 과목을 이용할 수 있어요.</p>
      <button onClick={() => setPreview(null)} className="mt-3 underline">다른 코드 등록</button>
    </div> : <form onSubmit={redeem}>
      <label htmlFor="pass-code" className="mt-3 block text-sm leading-relaxed text-[#526585]">네이버 스마트스토어에서 PDF와 함께 받은 이용권 코드를 입력하세요.</label>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input id="pass-code" required maxLength={80} value={value} disabled={busy} readOnly={!!preview}
          autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="GCNT-XXXX-XXXX-XXXX-XXXX"
          className="min-w-0 flex-1 rounded-xl border border-[#d8e1f1] bg-[#f7f9fd] px-3 py-3 font-mono text-[15px] uppercase tracking-wide focus:outline-2 focus:outline-[#245ae5]"
          onChange={event => { setValue(event.target.value); setError(""); }} />
        {!preview && <button disabled={busy} className={styles.action}>{busy ? "확인 중…" : "코드 확인"}</button>}
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      {preview ? <div className="mt-4 rounded-xl bg-[#eef4ff] p-4 text-sm">
        <strong className="text-lg text-[#245ae5]">통합 프리미엄 +{preview.months}개월</strong>
        <p className="mt-2 break-all">등록 계정 · {accountProvider(user?.app_metadata.provider)} {user?.email}</p>
        <p className="mt-1">예상 만료일 · {membershipDate(preview.premium_until)}</p>
        <p className="mt-2 text-xs text-[#526585]">이 계정에 등록하면 다른 계정에서 같은 코드를 사용할 수 없어요.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button disabled={busy} className={styles.action}>{busy ? "등록 중…" : "이 계정에 등록"}</button>
          <button type="button" disabled={busy} className="px-2 py-3" onClick={() => setPreview(null)}>취소</button>
        </div>
      </div> : <p className="mt-3 text-xs leading-relaxed text-[#526585]">6개월·12개월 결합 상품 전용이에요. 남은 이용 기간에 더해지며, 만료된 경우 등록일부터 시작해요.</p>}
    </form>}
  </section>;
}
