"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { loginNoticeKey, safeReturnPath } from "@/lib/membership";
import { RecordHeader } from "@/components/StudyRecordUI";
import styles from "../../account/account.module.css";
import { syncServerSession } from "@/lib/session-sync";

let pendingCode: string | null = null;
let pendingExchange: ReturnType<typeof supabase.auth.exchangeCodeForSession> | null = null;

export default function Callback() {
  const [failed, setFailed] = useState(false);
  const [retryTicket, setRetryTicket] = useState("");
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (!code || params.has("error")) { setFailed(true); return; }
    if (pendingCode !== code || !pendingExchange) {
      pendingCode = code;
      pendingExchange = supabase.auth.exchangeCodeForSession(code);
    }
    void pendingExchange.then(async ({ data, error }) => {
      if (!active) return;
      if (error || !data.session) setFailed(true);
      else {
        await syncServerSession(data.session.access_token);
        if (!active) return;
        const ticket = params.get("ticket");
        if (ticket) {
          const claim = await supabase.rpc("claim_invite", { invite_ticket: ticket });
          if (!active) return;
          if (claim.error) {
            setRetryTicket(ticket);
            return;
          }
          if (!claim.data) {
            window.location.replace("/account?invite=unavailable#invite");
            return;
          }
        }
        try {
          sessionStorage.setItem(loginNoticeKey, data.session.user.id);
        } catch { /* Storage restrictions must not block navigation. */ }
        window.location.replace(safeReturnPath(params.get("next")));
      }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  if (retryTicket) return <div className={`${styles.surface} ${styles.dashboard} ${styles.guest}`}><RecordHeader eyebrow="기출노트 계정" title="초대 연결 확인"/><section className={`${styles.card} ${styles.guestCard}`}>
    <p role="alert">로그인했어요. 친구 초대를 연결하려면 다시 시도해 주세요.</p>
    <button className={styles.action+" mt-4"} onClick={async () => {
      const claim = await supabase.rpc("claim_invite", { invite_ticket: retryTicket });
      if (!claim.error) window.location.replace(claim.data ? "/account#invite" : "/account?invite=unavailable#invite");
    }}>초대 연결 다시 시도</button>
    <Link className={styles.secondary+" mt-3"} href="/account">내 계정으로 이동</Link>
  </section></div>;
  return <div className={`${styles.surface} ${styles.dashboard} ${styles.guest}`}><RecordHeader eyebrow="기출노트 계정" title={failed ? "로그인을 완료하지 못했어요" : "로그인 확인 중"}/><section className={`${styles.card} ${styles.guestCard}`}>
    <p role="status" className="mt-4 text-sm text-[var(--gc-subtle)]">{failed ? "로그인 링크가 만료되었거나 다른 브라우저에서 열렸을 수 있어요." : "잠시만 기다려 주세요."}</p>
    {failed && <Link href="/login" className={styles.action+" mt-5"}>다시 로그인</Link>}
  </section></div>;
}
