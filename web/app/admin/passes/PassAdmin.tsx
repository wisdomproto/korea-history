"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/AuthProvider";
import { membershipDate } from "@/lib/membership";
import { orderState, storeError, storePassMonths, type StorePassMonths, type StoreOrder } from "@/lib/store-pass";
import { supabase } from "@/lib/supabase";
import styles from "../../account/account.module.css";

type Action = "lookup" | "issue" | "reissue" | "cancel";

export default function PassAdmin() {
  const { user, loading } = useAccount();
  return <div className={`${styles.surface} mx-auto max-w-2xl space-y-5 py-6`}>
    {loading ? <p role="status">권한 확인 중…</p> : !user
      ? <Link href="/login?next=/admin/passes" className="inline-block font-bold text-[#245ae5] underline">운영자 계정으로 로그인</Link>
      : <OrderEditor key={user.id} />}
  </div>;
}

function OrderEditor() {
  const [access, setAccess] = useState<"checking" | "denied" | "error" | "allowed">("checking");
  const [number, setNumber] = useState("");
  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [missing, setMissing] = useState(false);
  const [months, setMonths] = useState<StorePassMonths | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [pending, setPending] = useState<"reissue" | "cancel" | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void supabase.rpc("store_operator").then(({ data, error }) => {
      if (active) setAccess(error ? "error" : data === true ? "allowed" : "denied");
    });
    return () => { active = false; };
  }, []);
  if (access === "checking") return <p role="status">권한 확인 중…</p>;
  if (access !== "allowed") return <p role="alert">{access === "error" ? "운영 권한을 확인하지 못했어요. 새로고침해 주세요." : "이용권 발급 권한이 없는 계정이에요."}</p>;

  function reset() {
    setOrder(null); setMissing(false); setConfirmed(false); setMonths(null);
    setPending(null); setMessage(""); setError("");
  }
  async function run(action: Action) {
    if (busy) return;
    if (!/^\d{8,30}$/.test(number)) { setError("주문번호를 숫자 8~30자리로 입력해 주세요."); return; }
    if (action === "issue" && !(missing && confirmed && months)) return;
    if ((action === "reissue" || action === "cancel") && (pending !== action || order?.order_no !== number)) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const { data, error } = await supabase.rpc("store_order", {
        action, number_text: number, duration: action === "issue" ? months : null,
        expected_revision: order?.revision ?? null,
      });
      reset();
      if (error || !data) setError("처리 결과를 확인하지 못했어요. 주문번호를 다시 조회해 주세요.");
      else if (data.error === "missing" && action === "lookup") setMissing(true);
      else if (data.error) setError(storeError(data.error));
      else {
        setOrder(data);
        if (action === "cancel") {
          setMessage("이용권을 취소했어요. 스마트스토어 환불 처리는 별도예요.");
          window.dispatchEvent(new Event("gcnote:refresh-account"));
        }
      }
    } catch {
      reset();
      setError("연결이 끊겼어요. 재시도 전 주문 상태를 조회해 주세요.");
    } finally { setBusy(false); }
  }
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setMessage("클립보드에 복사했어요."); }
    catch { setMessage("코드를 선택해서 직접 복사해 주세요."); }
  }
  return <>
    <div className="flex justify-between text-sm font-bold text-[#245ae5]">
      <Link href="https://korea-history-production.up.railway.app/admin/">← 관리자 홈</Link>
      <Link href="/admin/members">회원 관리 →</Link>
    </div>
    <h1 className="text-3xl font-extrabold">이용권 발급 관리</h1>
    <section className={`${styles.card} p-5 sm:p-7`}>
      <h2 className="text-xl font-bold">스마트스토어 주문 조회</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#526585]">판매자센터에서 결제가 확인된 주문번호를 입력하세요. 한 주문에 코드 한 개를 발급할 수 있어요.</p>
      <form onSubmit={e => { e.preventDefault(); void run("lookup"); }} className="mt-4 flex flex-wrap gap-2">
        <input aria-label="스마트스토어 주문번호" required inputMode="numeric" autoComplete="off" placeholder="주문번호 입력" disabled={busy}
          value={number} onChange={e => { reset(); setNumber(e.target.value.trim()); }}
          className="min-w-0 flex-1 rounded-xl border border-[#d8e1f1] bg-[#f7f9fd] px-3 py-3 text-sm focus:outline-2 focus:outline-[#245ae5]" />
        <button disabled={busy} className={styles.action}>{busy ? "처리 중…" : "주문 조회"}</button>
      </form>
      <p className="mt-3 text-xs text-[#526585]">기출노트에서 발급한 내역만 조회해요. 네이버 결제 상태는 자동으로 확인되지 않아요.</p>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
    </section>
    {missing && <section className={`${styles.card} space-y-4 p-5 sm:p-7`}>
      <h2 className="text-xl font-bold">신규 코드 발급</h2>
      <p className="text-sm">주문 {number}에 발급된 코드가 없어요. PDF 세트의 3개월권은 발송 승인 후 다운로드 메일에 자동으로 포함돼요. 자동 발송과 중복되지 않도록 확인한 뒤 수동 처리가 필요한 세트 주문에만 발급하세요.</p>
      <div className="grid grid-cols-3 gap-2">{storePassMonths.map(n =>
        <button key={n} disabled={busy} aria-pressed={n === months} onClick={() => { setMonths(n); setConfirmed(false); }}
          className={`rounded-xl border py-4 text-sm font-bold ${n === months ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200"}`}>{n === 3 ? "PDF + 3개월" : n + "개월"}</button>)}</div>
      <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" disabled={busy || !months} checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />판매자센터에서 결제 완료와 주문번호, 이용 기간을 확인했어요.</label>
      <button className={styles.action} disabled={busy || !months || !confirmed} onClick={() => void run("issue")}>{months ? `${months}개월 ` : ""}이용권 발급</button>
    </section>}
    {order && <section className={`${styles.card} space-y-4 p-5 sm:p-7`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">통합 이용권 {order.months}개월</h2>
        <span className="rounded-full bg-[#ebf2ff] px-3 py-1 text-sm font-bold text-[#245ae5]">{orderState(order)}</span></div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 break-all text-sm">
        <dt>주문번호</dt><dd>{order.order_no}</dd>
        <dt>발급일</dt><dd>{membershipDate(order.issued_at)}</dd>
        {order.reissued_at && <><dt>재발급일</dt><dd>{membershipDate(order.reissued_at)}</dd></>}
        {order.redeemed_at && <><dt>등록일</dt><dd>{membershipDate(order.redeemed_at)}</dd>
          <dt>등록 회원 ID</dt><dd>{order.redeemed_by || "탈퇴한 회원"}</dd></>}
        {order.granted_until && <><dt>등록 시 만료일</dt><dd>{membershipDate(order.granted_until)}</dd></>}
        {order.cancelled_at && <><dt>취소일</dt><dd>{membershipDate(order.cancelled_at)}</dd></>}
        {order.adjusted_until && <><dt>조정 후 만료일</dt><dd>{membershipDate(order.adjusted_until)}</dd></>}
      </dl>
      {order.code && <div className="space-y-3 rounded-xl bg-[#eef4ff] p-4">
        <p className="text-sm font-semibold">코드는 지금만 보여요. 다른 주문을 조회하기 전에 복사해 주세요.</p>
        <code className="block select-all break-all text-lg font-bold text-blue-800">{order.code}</code>
        <div className="flex flex-wrap gap-3">
          <button className={styles.action} onClick={() => void copy(order.code!)}>코드 복사</button>
          <button className="px-2 text-sm font-bold text-blue-700" onClick={() => void copy(`기출노트 통합 이용권 ${order.months}개월\n등록 코드  ${order.code}\nhttps://gcnote.co.kr/account#redeem\n이용하실 계정으로 로그인한 후 내 정보에서 위 코드를 등록해 주세요. 한 계정에서 한 번만 사용할 수 있습니다.`)}>구매자 안내문 복사</button>
        </div>
      </div>}
      {message && <p role="status" className="text-sm font-bold text-emerald-800">{message}</p>}
      {!order.cancelled_at && !pending && <div className="flex gap-5 border-t border-slate-200 pt-4 text-sm font-bold">
        {!order.redeemed_at && <button disabled={busy} onClick={() => setPending("reissue")}>코드 재발급</button>}
        <button disabled={busy} className="text-red-700" onClick={() => setPending("cancel")}>이용권 취소</button>
      </div>}
      {pending && <div className="space-y-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">
        <strong>주문 {order.order_no} · {order.months}개월</strong>
        <p>{pending === "reissue" ? "기존 코드는 즉시 무효가 되고 새 코드가 발급돼요."
          : "판매자센터에서 주문 취소 또는 환불을 확인한 뒤 진행하세요. 해당 코드가 무효가 되고 이미 지급한 구매 기간은 회수돼요. 이 작업은 네이버 결제를 취소하지 않아요."}</p>
        <div className="flex flex-wrap gap-4">
          <button disabled={busy} className="rounded-lg bg-red-700 px-4 py-2 font-bold text-white" onClick={() => void run(pending)}>{pending === "reissue" ? "새 코드 발급 확정" : "이용권 취소 확정"}</button>
          <button disabled={busy} onClick={() => setPending(null)}>돌아가기</button>
        </div>
      </div>}
    </section>}
  </>;
}
