"use client";

import { useEffect, useState } from "react";
import { useAccount } from "@/components/AuthProvider";
import { membershipDate } from "@/lib/membership";
import { supabase } from "@/lib/supabase";
import styles from "./account.module.css";

type Message = { id: string; body: string; created_at: string; read_at: string | null };
const batch = 10;

export default function Inbox({ userId }: { userId: string }) {
  const { unread } = useAccount();
  const [items, setItems] = useState<Message[]>([]);
  const [limit, setLimit] = useState(batch);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [readFailed, setReadFailed] = useState<string | null>(null);
  const [refresh, reload] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (location.hash === "#inbox") document.getElementById("inbox")?.scrollIntoView();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      const { data, error } = await supabase.from("member_messages")
        .select("id,body,created_at,read_at").eq("user_id", userId)
        .order("created_at", { ascending: false }).order("id", { ascending: false })
        .limit(limit + 1).abortSignal(controller.signal).returns<Message[]>();
      if (controller.signal.aborted) return;
      setLoading(false);
      setFailed(!!error);
      if (data) setItems(data);
    }
    void load();
    return () => controller.abort();
  }, [userId, unread, limit, refresh]);

  async function markRead(id: string) {
    setReadFailed(null);
    const { data, error } = await supabase.rpc("read_member_message", { message_id: id });
    if (error || !data) { setReadFailed(id); return; }
    setItems(list => list.map(m => m.id === id ? { ...m, read_at: data } : m));
    window.dispatchEvent(new Event("gcnote:refresh-inbox"));
  }
  return <section id="inbox" className={`${styles.card} scroll-mt-28 px-5 py-4 sm:px-7`}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-lg font-bold">받은 메시지
        {unread > 0 && <span className="rounded-full bg-rose-50 px-2 py-1 text-xs text-rose-700">안 읽음 {unread}</span>}
      </h2>
      <button className="text-xs font-semibold text-[#245ae5]" disabled={loading} onClick={() => {
        reload(i => i + 1); window.dispatchEvent(new Event("gcnote:refresh-inbox"));
      }}>새로고침</button>
    </div>
    {failed ? <p role="alert" className="mt-2 text-sm text-rose-700">메시지를 불러오지 못했어요. 새로고침해 주세요.</p>
      : !items.length && <p className="mt-2 text-sm text-[var(--gc-subtle)]">{loading ? "확인 중…" : "받은 메시지가 없어요."}</p>}
    {items.slice(0, limit).map(m => <article key={m.id} className="mt-3 border-t border-[var(--gc-hairline)] pt-3">
      <button className="block w-full text-left" aria-expanded={expanded === m.id} onClick={() => {
        const open = expanded !== m.id;
        setExpanded(open ? m.id : null);
        if (open && !m.read_at) void markRead(m.id);
      }}>
        <span className="flex items-center gap-2 text-xs text-[var(--gc-subtle)]">
          {!m.read_at && <b className="text-rose-600">새 메시지</b>}기출노트 운영자 · {membershipDate(m.created_at)}
          <span className="ml-auto shrink-0 font-semibold text-[#245ae5]">{expanded === m.id ? "접기" : "열기"}</span>
        </span>
        {expanded !== m.id && <span className="mt-1 block truncate text-sm font-medium">{m.body}</span>}
      </button>
      {expanded === m.id && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 [overflow-wrap:anywhere]">{m.body}</p>}
      {readFailed === m.id && <button className="text-xs text-rose-700" onClick={() => void markRead(m.id)}>읽음 처리 실패 · 다시 시도</button>}
    </article>)}
    {items.length > limit && <button disabled={loading} onClick={() => setLimit(n => n + batch)} className="mt-4 w-full rounded-lg bg-blue-50 py-2 text-sm font-bold text-blue-700">이전 메시지 더 보기</button>}
  </section>;
}
