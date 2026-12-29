"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { accountProvider, membershipDate, type MembershipTransaction } from "../../../lib/membership";
import s from "./directory.module.css";

const filters = { all: "전체 회원", active: "이용 중", soon: "3일 내 만료", expired: "만료", none: "이용권 없음" };
type Filter = keyof typeof filters;
type Member = {
  id: string; email: string | null; provider: string | null;
  created_at: string; last_sign_in_at: string | null; premium_until: string | null;
  status: Exclude<Filter, "all">;
};
type Change = MembershipTransaction & { previous_until: string | null; order_no: string | null };
type Result<T> = { rows: T[]; total: number };
type Directory = Result<Member> & { counts: Record<Filter, number> };
const source = { trial: "신규 가입 무료체험", referral: "친구 초대", purchase: "이용권 등록", adjustment: "관리자 만료일 변경" };
export type ToolProps = { member: Member; updated: (until: string) => void };
type Tools = React.ComponentType<ToolProps>;
const date = (v: string | null) => v ? membershipDate(v, false) : "—";
const time = (v: string | null) => v ? membershipDate(v) : "—";

export type ReadDirectory = (
  params: { query_text: string; filter_key: Filter; page_no: number; detail_id: string | null },
  signal: AbortSignal,
) => Promise<{ data: unknown; error?: { code: string } | null }>;

const Reader = createContext<ReadDirectory | null>(null);

function useDirectory<T>(query: string, filter: Filter, page: number, member: string | null = null) {
  const read = useContext(Reader)!;
  const [refresh, update] = useState(0);
  const [state, set] = useState<{key: string; data?: T; error?: string}>();
  const key = JSON.stringify([query, filter, page, member, refresh]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const { data, error } = await read({
          query_text: query, filter_key: filter, page_no: page, detail_id: member,
        }, controller.signal);
        if (controller.signal.aborted) return;
        if (!error && data) set({ key, data: data as T });
        else set({ key, error: error?.code === "42501" ? "회원 조회 권한이 없는 계정입니다." : "회원 정보를 불러오지 못했습니다." });
      } catch {
        if (!controller.signal.aborted) set({ key, error: "연결을 확인한 뒤 다시 시도하세요." });
      }
    }
    void load();
    return () => controller.abort();
  }, [read, query, filter, page, member, key]);
  const current = state?.key === key ? state : undefined;
  const retry = () => update(n => n + 1);
  const notice = current?.error
    ? <p role="alert" className={s.empty}>{current.error} <button onClick={retry}>다시 확인</button></p>
    : <p role="status" className={s.empty}>확인 중…</p>;
  return { data: current?.data, notice, retry, failed: !!current?.error };
}

function Pager({ total, page, move }: {total: number; page: number; move: (n: number) => void}) {
  const last = Math.max(1, Math.ceil(total / 20));
  if (last === 1 && page === 1) return null;
  return <nav aria-label="페이지 이동" className={s.pager}>
    <button disabled={page === 1} onClick={() => move(page - 1)}>← 이전</button>
    {page} / {last}
    <button disabled={page >= last} onClick={() => move(page + 1)}>다음 →</button>
  </nav>;
}

function History({ member, close, tools: Actions }: {member: Member; close: (changed: boolean) => void; tools?: Tools}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [until, setUntil] = useState(member.premium_until);
  const [page, move] = useState(1);
  const { data, notice, retry } = useDirectory<Result<Change>>("", "all", page, member.id);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog className={s.dialog} ref={dialog} aria-labelledby="member-heading" onClose={() => close(until !== member.premium_until)}>
    <div className={s.line}><h2 id="member-heading">회원 상세</h2><button onClick={() => dialog.current?.close()}>닫기 ×</button></div>
    <strong>{member.email || "이메일 미제공"}</strong><small>{member.id}</small>
    <dl>
      <dt>로그인 방식</dt><dd>{accountProvider(member.provider ?? undefined)}</dd>
      <dt>가입일</dt><dd>{time(member.created_at)}</dd>
      <dt>최근 로그인</dt><dd>{time(member.last_sign_in_at)}</dd>
      <dt>이용권 만료</dt><dd>{time(until)}</dd>
    </dl>
    {Actions && <Actions member={{ ...member, premium_until: until }} updated={value => {
      setUntil(value); move(1); retry();
    }} />}
    <h2>이용권 이력 {data && <span>· {data.total}건</span>}</h2>
    {!data ? notice : <>
      {!data.total && <p className={s.empty}>등록된 이력이 없습니다.</p>}
      {data.rows.map(c => <article key={c.id}>
        <div className={s.line}><b>{c.source === "adjustment" && c.purchase_months ? "구매 취소" : source[c.source]} {c.purchase_months ? c.purchase_months + "개월" : ""}</b><small>{time(c.created_at)}</small></div>
        {c.order_no && <p>주문번호 {c.order_no}</p>}
        <p>만료일 {time(c.previous_until)} → {time(c.premium_until)}</p>
      </article>)}
      <Pager total={data.total} page={page} move={move}/>
    </>}
  </dialog>;
}

export default function DirectoryView({ read, home, passes, tools }: { read: ReadDirectory; home: string; passes: string; tools?: Tools }) {
  return <Reader.Provider value={read}>
    <div className={s.panel}>
      <div className={s.line}><a href={home}>← 관리자 홈</a><a href={passes}>이용권 발급 관리 →</a></div>
      <DirectoryList tools={tools} />
    </div>
  </Reader.Provider>;
}

function DirectoryList({ tools }: { tools?: Tools }) {
  const [input, setInput] = useState("");
  const [query, search] = useState("");
  const [filter, select] = useState<Filter>("all");
  const [page, move] = useState(1);
  const [selected, open] = useState<Member | null>(null);
  const { data, notice, retry, failed } = useDirectory<Directory>(query, filter, page);
  if (failed || !data) return notice;
  return <>
    <div className={s.line}><h1>회원 관리</h1><button onClick={retry}>새로고침 ↻</button></div>
    <div className={s.filters}>
      {(Object.keys(filters) as Filter[]).map(k => <button key={k} aria-pressed={filter === k} onClick={() => {select(k); move(1);}}>
        {filters[k]}<strong>{data?.counts[k].toLocaleString("ko-KR") ?? "–"}</strong>
      </button>)}
    </div>
    <small>이용 중에는 무료체험과 3일 내 만료 회원이 포함됩니다. 모든 날짜는 한국 시간 기준입니다.</small>
    <form onSubmit={e => { e.preventDefault(); move(1); search(input.trim()); }}>
      <input aria-label="회원 검색" type="search" autoComplete="off" maxLength={254} placeholder="이메일, 회원 ID 또는 등록한 주문번호" value={input} onChange={e => setInput(e.target.value)} />
      <button type="submit">검색</button>
      <button type="button" onClick={() => {setInput(""); search(""); select("all"); move(1);}}>초기화</button>
    </form>
    <div>
      <h2>{filters[filter]} · {data.total.toLocaleString("ko-KR")}명</h2>
      <div className={s.table}>
        <div className={s.head}><span>계정 / 로그인 방식</span><span>가입일</span><span>이용 상태</span><span>만료일</span><span>상세</span></div>
        {data.rows.map(m => <button key={m.id} className={s.row} onClick={() => open(m)} aria-haspopup="dialog">
          <span><b>{m.email || "이메일 미제공"}</b><small>{accountProvider(m.provider ?? undefined)} · {m.id.slice(0,8)}</small></span>
          <span><i>가입 </i>{date(m.created_at)}</span>
          <span className={s.status} data-status={m.status}>{filters[m.status]}</span>
          <span><i>만료 </i>{date(m.premium_until)}</span><span className={s.more}>상세 ›</span>
        </button>)}
        {!data.rows.length && <p className={s.empty}>조건에 맞는 회원이 없습니다.</p>}
      </div>
      <Pager total={data.total} page={page} move={move}/>
    </div>
    {selected && <History member={selected} tools={tools} close={changed => {
      open(null);
      if (changed) retry();
    }}/>}
  </>;
}
