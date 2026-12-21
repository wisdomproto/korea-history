"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { eventDate, formatHistoryYear, type HistoryEvent } from "@/lib/history-events";
import styles from "./events.module.css";

interface Props {
  events: HistoryEvent[];
  current?: HistoryEvent;
  onSelect: (event: HistoryEvent) => void;
  compact?: boolean;
  year?: number;
  tools?: ReactNode;
}

export default function EventNavigator({events, current, onSelect, compact, year, tools}: Props) {
  const index = events.findIndex(e => e.id === current?.id);
  const after = events.findIndex(e => e.year > (year ?? -Infinity));
  const next = index >= 0 ? index+1 : after < 0 ? events.length : after;
  const previous = index >= 0 ? index-1 : next-1;
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    const card = el?.children[index < 0 ? Math.min(next,events.length-1) : index] as HTMLElement | undefined;
    if (!el || !card) return;
    // Only move the horizontal strip. Scrolling the page here breaks Back restoration.
    const center = () => { el.scrollLeft = card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2; };
    center();
    const resize = new ResizeObserver(center);
    resize.observe(el);
    return () => resize.disconnect();
  }, [index, events, next, compact]);
  return <nav aria-label="사건 연대표" className={styles.nav}>
    <div className={styles.controls}>
      <h2>사건 연대표</h2>
      <label className={styles.jump}>
        <span aria-live="polite">{index < 0 && year ? formatHistoryYear(year) : (index+1)+" / "+events.length}</span>
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.8" fill="none"/></svg>
        <select aria-label="연도와 사건 선택" value={current?.id ?? ""} onChange={e => {
          const item = events.find(item => item.id === e.target.value);
          if (item) onSelect(item);
        }}>
          {index < 0 && <option value="" disabled>사건 선택</option>}
          {events.map(e => <option value={e.id} key={e.id}>{eventDate(e)} · {e.title}</option>)}
        </select>
      </label>
      {tools}
      <div className={styles.steps}>
        <button aria-label="이전 사건" disabled={previous < 0} onClick={() => onSelect(events[previous])}><span>‹</span> 이전 사건</button>
        <button aria-label="다음 사건" disabled={next >= events.length} onClick={() => onSelect(events[next])}>다음 사건 <span>›</span></button>
      </div>
    </div>
    {!compact && <div className={styles.strip} ref={strip}>
      {events.map((e,i) => <button key={e.id} aria-pressed={index === i} onClick={() => onSelect(e)}
        title={eventDate(e)+" · "+e.title+(e.place?" · "+e.place.label:"")}
        onKeyDown={key=>{
          if (key.key!=="ArrowLeft" && key.key!=="ArrowRight") return;
          key.preventDefault();
          const to = i + (key.key==="ArrowLeft" ? -1 : 1);
          if (!events[to]) return;
          (strip.current?.children[to] as HTMLElement)?.focus({preventScroll:true});
          onSelect(events[to]);
        }}>
        <time>{eventDate(e)}</time><i aria-hidden="true"/><b>{e.title.split(" (")[0]}</b>
      </button>)}
    </div>}
  </nav>;
}
