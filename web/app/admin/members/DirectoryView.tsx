"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { accountProvider, membershipDate, type MembershipKind, type MembershipTransaction } from "../../../lib/membership";
import s from "./directory.module.css";

const statusFilters = { all: "전체 회원", active: "이용 중", soon: "3일 내 만료", expired: "만료", pending: "이메일 인증 대기", none: "이용권 없음" };
const membershipFilters = { trial: "무료체험 회원", paid: "유료회원", converted: "유료 전환 회원", referral: "친구 초대 이용권", adjusted: "관리자 지급 이용권" };
const filters = { ...statusFilters, ...membershipFilters };
type Filter = keyof typeof filters;
const kindLabels: Record<MembershipKind, string> = { trial: "무료체험", paid: "유료 이용권", referral: "친구 초대", adjusted: "관리자 지급", inactive: "이용권 없음" };
const sorts = {
  study_desc: "최근 학습일 최신순", study_asc: "최근 학습일 오래된순",
  grades_desc: "풀이 많은 순", grades_asc: "풀이 적은 순",
  invites_desc: "초대 가입 많은 순", invites_asc: "초대 가입 적은 순",
  joined_desc: "최근 가입순", joined_asc: "가입 오래된 순",
  expiry_asc: "만료일 빠른 순", expiry_desc: "만료일 늦은 순",
};
type Sort = keyof typeof sorts;
const defaultSort: Sort = "study_desc";
type Member = {
  id: string; email: string | null; provider: string | null;
  created_at: string; last_sign_in_at: string | null; premium_until: string | null;
  last_study_at: string | null; grades_30d: number;
  invite_total: number; invite_successes: number;
  status: Exclude<keyof typeof statusFilters, "all">;
  membership_kind?: MembershipKind;
};
type Change = MembershipTransaction & { previous_until: string | null; order_no: string | null };
type Result<T> = { rows: T[]; total: number };
type Directory = Result<Member> & { counts: Record<Filter, number>; conversion?: { trial_started: number; converted: number } };
type MemberHistory = Result<Change> & { membership_kind?: MembershipKind };
const source = { trial: "신규 가입 무료체험", referral: "친구 초대", purchase: "이용권 등록", adjustment: "관리자 만료일 변경" };
export type ToolProps = { member: Member; updated: (until: string) => void };
type Tools = React.ComponentType<ToolProps>;
const shortDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });
const date = (v: string | null) => v ? shortDate.format(new Date(v)) : "—";
const time = (v: string | null) => v ? membershipDate(v) : "—";

function Invites({ member, detail = false }: { member: Member; detail?: boolean }) {
  const { invite_total: total, invite_successes: success } = member;
  if (total == null || success == null) return <>—</>;
  const pending = total - success;
  return <span className={s.invites} data-has-invites={total > 0}>
    {!detail && <i>초대 가입 </i>}
    <b>{total.toLocaleString("ko-KR")}명</b>
    {(total > 0 || detail) && <small>성공 {success}명 · 진행 중 {pending}명</small>}
    {detail && <small>누적 보상 {(success * 7).toLocaleString("ko-KR")}일</small>}
  </span>;
}

export type ReadDirectory = (
  params: { query_text: string; filter_key: Filter; page_no: number; detail_id: string | null; sort_key: Sort },
  signal: AbortSignal,
) => Promise<{ data: unknown; error?: { code: string } | null }>;

const Reader = createContext<ReadDirectory | null>(null);

function useDirectory<T>(query: string, filter: Filter, page: number, member: string | null = null, sort: Sort = defaultSort) {
  const read = useContext(Reader)!;
  const [refresh, update] = useState(0);
  const [state, set] = useState<{key: string; data?: T; error?: string}>();
  const key = JSON.stringify([query, filter, page, member, sort, refresh]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const { data, error } = await read({
          query_text: query, filter_key: filter, page_no: page, detail_id: member, sort_key: sort,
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
  }, [read, query, filter, page, member, sort, key]);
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
  const { data, notice, retry } = useDirectory<MemberHistory>("", "all", page, member.id);
  const kind = data?.membership_kind ?? member.membership_kind;
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog className={s.dialog} ref={dialog} aria-labelledby="member-heading" onClose={() => close(until !== member.premium_until)}>
    <div className={s.line}><h2 id="member-heading">회원 상세</h2><button onClick={() => dialog.current?.close()}>닫기 ×</button></div>
    <strong>{member.email || "이메일 미제공"}</strong><small>{member.id}</small>
    <dl>
      <dt>로그인 방식</dt><dd>{accountProvider(member.provider ?? undefined)}</dd>
      {member.status === "pending" && !until && <>
        <dt>가입 상태</dt><dd><span className={s.status} data-status="pending">{filters.pending}</span>
          <small className={s.explanation}>메일의 로그인 링크로 인증을 마치면 7일 무료체험이 시작돼요.</small>
        </dd>
      </>}
      <dt>가입일</dt><dd>{time(member.created_at)}</dd>
      <dt>최근 로그인</dt><dd>{time(member.last_sign_in_at)}</dd>
      {kind && <><dt>이용권 종류</dt><dd><span className={s.kind} data-kind={kind}>{kindLabels[kind]}</span></dd></>}
      <dt>이용권 만료</dt><dd>{time(until)}</dd>
      <dt>초대 가입</dt><dd><Invites member={member} detail /></dd>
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
  const [sort, setSort] = useState<Sort>(defaultSort);
  const { data, notice, retry, failed } = useDirectory<Directory>(query, filter, page, null, sort);
  function selectFilter(next: Filter) { select(next); move(1); }
  function order(next: Sort) { setSort(next); move(1); }
  function column(name: "study" | "grades" | "invites" | "joined" | "expiry", label: string) {
    const active = sort.startsWith(name + "_");
    const asc = sort.endsWith("_asc");
    const next: Sort = (active ? !asc : name === "expiry") ? `${name}_asc` : `${name}_desc`;
    return <button className={s.sort} data-active={active} type="button" title={sorts[next]}
      aria-label={label + (active ? (asc ? " 오름차순" : " 내림차순") : "") + ", " + sorts[next] + "으로 정렬"}
      onClick={() => order(next)}>{label} <span aria-hidden>{active ? (asc ? "↑" : "↓") : "↕"}</span></button>;
  }
  if (failed || !data) return notice;
  const conversion = data.conversion;
  return <>
    <div className={s.line}><h1>회원 관리</h1><button onClick={retry}>새로고침 ↻</button></div>
    {conversion && <>
      <div className={s.membershipMetrics} role="group" aria-label="회원 유형 및 유료 전환율">
        {(["trial", "paid"] as const).map(k => <button key={k} data-kind={k} aria-pressed={filter === k} onClick={() => selectFilter(k)}>
          {membershipFilters[k]}<strong>{data.counts[k].toLocaleString("ko-KR")}명</strong><small>현재 이용 중</small>
        </button>)}
        <button className={s.conversion} aria-pressed={filter === "converted"} onClick={() => selectFilter("converted")}>
          유료 전환율<strong>{conversion.trial_started ? (100 * conversion.converted / conversion.trial_started).toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + "%" : "—"}</strong>
          <small>전환 {conversion.converted.toLocaleString("ko-KR")}명 / 체험 시작 {conversion.trial_started.toLocaleString("ko-KR")}명</small>
        </button>
      </div>
      <div className={s.kindFilters} role="group" aria-label="추가 이용권 유형 필터">
        {(["referral", "adjusted"] as const).map(k => <button key={k} aria-pressed={filter === k} onClick={() => selectFilter(k)}>{membershipFilters[k]} {data.counts[k].toLocaleString("ko-KR")}명</button>)}
        <small>전환율은 무료체험 시작 회원 중 취소되지 않은 구매 이력이 있는 회원의 비율입니다. 이용 기간이 만료된 전환 회원도 포함합니다.</small>
      </div>
    </>}
    <div className={s.filters} role="group" aria-label="회원 상태 필터">
      {(Object.keys(statusFilters) as (keyof typeof statusFilters)[]).map(k => <button key={k} data-status={k} aria-pressed={filter === k} onClick={() => selectFilter(k)}>
        {filters[k]}<strong>{data.counts[k]?.toLocaleString("ko-KR") ?? "–"}</strong>
      </button>)}
    </div>
    <small>이용 중에는 무료체험과 3일 내 만료 회원이 포함됩니다. 모든 날짜는 한국 시간 기준입니다.</small>
    <form onSubmit={e => { e.preventDefault(); move(1); search(input.trim()); }}>
      <input aria-label="회원 검색" type="search" autoComplete="off" maxLength={254} placeholder="이메일, 회원 ID 또는 등록한 주문번호" value={input} onChange={e => setInput(e.target.value)} />
      <button type="submit">검색</button>
      <button type="button" onClick={() => {setInput(""); search(""); select("all"); order(defaultSort);}}>초기화</button>
    </form>
    <div>
      <div className={s.summary}>
        <h2>{filters[filter]} · {data.total.toLocaleString("ko-KR")}명</h2>
        <select className={s.order} aria-label="회원 정렬" value={sort} onChange={e => order(e.target.value as Sort)}>
          {Object.entries(sorts).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      <small className={s.caption}>최근 학습일은 마지막 채점 또는 요약노트 열람일이에요. 풀이 횟수는 최근 30일간 재도전을 포함해요.<br/>
        초대 가입은 각 회원의 링크로 가입한 친구 수예요. 친구가 서로 다른 기출 10문제를 채점하면 초대한 회원에게 7일이 지급돼요.</small>
      <div className={s.table}>
        <div className={s.head}><span>계정 / 로그인 방식</span>{column("study", "최근 학습일")}{column("grades", "풀이 횟수")}{column("invites", "초대 가입")}<span>이용 상태</span>{column("expiry", "만료일")}{column("joined", "가입일")}<span>상세</span></div>
        {data.rows.map(m => <button key={m.id} className={s.row} onClick={() => open(m)} aria-haspopup="dialog">
          <span><b>{m.email || "이메일 미제공"}</b><small>{accountProvider(m.provider ?? undefined)} · {m.id.slice(0,8)}</small></span>
          <span className={s.study} title={time(m.last_study_at)}><i>최근 학습일 </i>{m.last_study_at ? date(m.last_study_at) : "기록 없음"}</span>
          <span className={s.grades}><i>풀이 </i>{m.grades_30d.toLocaleString("ko-KR")}회</span>
          <Invites member={m} />
          <span className={s.membershipState}>
            {m.membership_kind && m.membership_kind !== "inactive" && <span className={s.kind} data-kind={m.membership_kind}>{kindLabels[m.membership_kind]}</span>}
            <span className={s.status} data-status={m.status}>{statusFilters[m.status]}</span>
          </span>
          <span className={s.expiry}><i>만료 </i>{date(m.premium_until)}</span>
          <span className={s.joined}><i>가입 </i>{date(m.created_at)}</span><span className={s.more}>상세 ›</span>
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
