import { useEffect, useRef, useState } from 'react';
import type { ToolProps } from '../../web/app/admin/members/DirectoryView';
import { membershipDate } from '../../web/lib/membership';
import s from './MemberTools.module.css';

type Day = { day: string; grades: number; notes: number; last: string };
type Overview = {
  today: string; days: Day[];
  review: { saved: number; resolved: number };
  messages: { id: string; body: string; created_at: string; read_at: string | null }[];
};
type Edit = 'expiry' | 'message';
type Request = { target: string; action: 'overview' } | {
  target: string; action: Edit; content: string; request_id: string; expected_until: string | null;
};

async function call<T>(body: Request, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/member-action', {
    method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal,
  });
  if (response.status === 401) location.reload();
  if (!response.ok) throw new Error('failed');
  const result = await response.json();
  if (result.error) throw new Error(result.error);
  return result;
}
const seoulDay = (v: string) => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date(v));

function Activity({ data }: { data: Overview }) {
  const totals = data.days.reduce((total, day) => ({
    grades: total.grades + day.grades, notes: total.notes + day.notes,
  }), { grades: 0, notes: 0 });
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.parse(data.today) - (6 - i) * 86400000).toISOString().slice(0, 10);
    return data.days.find(d => d.day === date) ?? { day: date, grades: 0, notes: 0 };
  });
  const max = Math.max(1, ...week.map(d => d.grades + d.notes));
  return <section className={s.activity}>
    <div className={s.top}><b>최근 30일 학습</b><small>한국 시간 기준</small></div>
    {data.days.length ? <>
      <div className={s.metrics}>
        <div>학습일<strong>{data.days.length}일</strong></div>
        <div>채점<strong>{totals.grades}회</strong></div>
        <div>요약노트 열람<strong>{totals.notes}회</strong></div>
      </div>
      <div className={s.chart} aria-label="최근 7일 채점과 노트 열람 합계">
        {week.map(d => <div key={d.day} title={`채점 ${d.grades}회 · 열람 ${d.notes}회`}>
          <b>{d.grades + d.notes}</b>
          <span style={{height: 3 + 36 * (d.grades + d.notes) / max, background: d.grades + d.notes ? '#3264ed' : '#dfe6f1'}} />
          {d.day.slice(5).replace('-', '/')}
        </div>)}
      </div>
      <small>최근 7일 채점·열람 합계 · 재도전 포함</small>
      <small>마지막 학습 {membershipDate(data.days[0].last)}</small>
    </> : <p className={s.hint}>집계 시작 후 로그인한 상태에서 채점하거나 요약노트를 열어 본 기록이 없어요.</p>}
    <div className={s.review}>오답노트에 저장된 {data.review.saved}문제 중 <b>{data.review.resolved}문제 해결</b></div>
  </section>;
}

export default function MemberTools({ member, updated }: ToolProps) {
  const [data, setData] = useState<Overview>();
  const [retry, reload] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [mode, setMode] = useState<Edit>('expiry');
  const [date, setDate] = useState(() => seoulDay(member.premium_until ?? new Date().toISOString()));
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);
  const pending = useRef<{ key: string; id: string }>();
  const target = member.id;
  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);
    void call<Overview>({ target, action: 'overview' }, controller.signal)
      .then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(() => { if (!controller.signal.aborted) setLoadError(true); });
    return () => controller.abort();
  }, [target, retry]);
  const expiry = mode === 'expiry';
  const content = expiry ? date : message.trim();
  const expected = expiry ? member.premium_until : null;
  async function submit() {
    if (!content || busy) return;
    const who = member.email || target;
    const confirmText = expiry
      ? `${who}\n${expected ? membershipDate(expected) : '이용권 없음'} → ${date} 23:59 (한국 시간)\n이 날짜로 만료일을 변경할까요?`
      : `${who} 님에게 이 메시지를 보낼까요?\n\n${content}`;
    if (!window.confirm(confirmText)) return;
    const key = JSON.stringify([target, mode, content, expected]);
    if (pending.current?.key !== key) pending.current = { key, id: crypto.randomUUID() };
    setBusy(true); setStatus(''); setFailed(false);
    try {
      const result = await call<{ until?: string; id?: string }>({
        target, action: mode, content, request_id: pending.current.id, expected_until: expected,
      });
      if (expiry && result.until) {
        updated(result.until);
        setStatus('만료일을 변경했어요. 이용권 이력에 반영됐어요.');
      } else if (!expiry && result.id) {
        setMessage(''); setStatus('메시지를 보냈어요.');
      } else throw new Error('failed');
      pending.current = undefined;
      reload(v => v + 1);
    } catch (err) {
      setFailed(true);
      setStatus(err instanceof Error && err.message === 'changed'
        ? '다른 변경 사항이 있어요. 상세를 닫고 목록을 새로고침해 주세요.'
        : '처리 결과를 확인하지 못했어요. 같은 내용으로 다시 시도해 주세요.');
    } finally { setBusy(false); }
  }
  return <div className={s.tools}>
    <div className={s.tabs}>
      {(['expiry','message'] as const).map(k => <button key={k} type="button" aria-pressed={mode === k}
        disabled={busy} onClick={() => { setMode(k); setStatus(''); }}>{k === 'expiry' ? '만료일 변경' : '메시지 보내기'}</button>)}
    </div>
    <form onSubmit={e => { e.preventDefault(); void submit(); }}>
      {expiry ? <>
        <label htmlFor="member-expiry">변경할 만료일 · 한국 시간 23:59까지</label>
        <input type="date" id="member-expiry" value={date} required disabled={busy} min="2000-01-01" max="2099-12-31"
          onChange={e => { setDate(e.target.value); setStatus(''); }} />
      </> : <>
        <label htmlFor="member-body">내 정보로 전달할 메시지 · {message.length}/1,000</label>
        <textarea id="member-body" required maxLength={1000} rows={4} disabled={busy} value={message}
          placeholder="이 회원에게 전달할 내용을 입력하세요." onChange={e => { setMessage(e.target.value); setStatus(''); }} />
      </>}
      <button type="submit" disabled={!content || busy}>{busy ? '처리 중…' : expiry ? '변경 저장' : '보내기'}</button>
    </form>
    {status && <p className={s.feedback} role={failed ? 'alert' : 'status'}>{status}</p>}
    {loadError && <button type="button" onClick={() => reload(n => n+1)}>학습·메시지 다시 불러오기</button>}
    {data && !expiry && <section>
      <b>최근 보낸 메시지 · 최대 10개</b>
      {!data.messages.length && <small>보낸 메시지가 없어요.</small>}
      {data.messages.map(m => <article key={m.id}>
        <div className={s.top}><small>{membershipDate(m.created_at)}</small>
          <b title={m.read_at ? membershipDate(m.read_at) : undefined}>{m.read_at ? '읽음' : '안 읽음'}</b></div>
        <p className={s.body}>{m.body}</p>
      </article>)}
    </section>}
    {data && <Activity data={data} />}
  </div>;
}
