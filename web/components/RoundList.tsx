"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { HomeIcon } from "./HomeIcons";
import styles from "./round-list.module.css";

export interface RoundListItem {
  id: string | number;
  label: string;
  date?: string;
  questionCount: number;
  href: string;
  badge?: string;
  quickLinks?: { number: number; href: string }[];
}

function yearOf(item: RoundListItem) {
  return item.date?.match(/^\d{4}/)?.[0] ?? "";
}

function dateLabel(date?: string) {
  if (!date) return "";
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!parts) return date;
  return `${parts[1]}년 ${Number(parts[2])}월 ${Number(parts[3])}일`;
}

function RoundCard({ item }: { item: RoundListItem }) {
  const [expanded,setExpanded]=useState(false);
  const date = dateLabel(item.date);
  const label = item.label || date || "기출문제";
  return <article className={styles.card}>
    <Link href={item.href} prefetch={false} className={styles.cardLink} aria-label={`${label} ${item.questionCount}문항 풀기`}>
      <span className={styles.icon}><HomeIcon name="quiz" /></span>
      <div className={styles.info}>
        <div className={styles.title}>{label}</div>
        {date && date !== label && <time dateTime={item.date}>{date}</time>}
        <div className={styles.meta}>
          <span>{item.questionCount.toLocaleString("ko-KR")}문항</span>
          {item.badge && <span className={styles.badge}>{item.badge}</span>}
        </div>
      </div>
      <span className={styles.start}><HomeIcon name="play" /> 풀기</span>
    </Link>
    {!!item.quickLinks?.length && <details className={styles.quick} onToggle={event=>setExpanded(event.currentTarget.open)}>
      <summary>문제 번호로 이동</summary>
      <div>{item.quickLinks.slice(0,expanded?item.quickLinks.length:10).map(({number, href}) => <Link key={number} href={href} prefetch={false} aria-label={`${label} ${number}번 문제`}>{number}</Link>)}</div>
    </details>}
  </article>;
}

export default function RoundList({ items }: { items: RoundListItem[] }) {
  const [year, setYear] = useState("");
  const [query, setQuery] = useState("");
  useEffect(()=>{
    const restore=()=>{const params=new URLSearchParams(location.search);setYear(params.get("year")??"");setQuery(params.get("q")??"");};
    restore();window.addEventListener("popstate",restore);return ()=>window.removeEventListener("popstate",restore);
  },[]);
  function changeFilter(key:"q"|"year",value:string) {
    const url=new URL(location.href);value?url.searchParams.set(key,value):url.searchParams.delete(key);
    window.history.replaceState(null,"",url);
    if(key==="q")setQuery(value);else setYear(value);
  }
  const years = useMemo(() => [...new Set(items.map(yearOf).filter(Boolean))].sort((a, b) => b.localeCompare(a)), [items]);
  const visibleItems = useMemo(() => {
    const search = query.trim().toLowerCase().replace(/\s+/g, "");
    return items.filter(item => {
      if (year && yearOf(item) !== year) return false;
      const searchable = `${item.label} ${item.date ?? ""} ${dateLabel(item.date)} ${item.badge ?? ""}`.toLowerCase().replace(/\s+/g, "");
      return !search || searchable.includes(search);
    });
  }, [items, year, query]);
  const visibleCount = visibleItems.length;

  return <section className={styles.panel} aria-labelledby="round-list-heading">
    <div className={styles.heading}>
      <h2 id="round-list-heading">시험 회차</h2>
      <span aria-live="polite">{visibleCount === items.length ? `${items.length}개 회차` : `${visibleCount} / ${items.length}개 회차`}</span>
    </div>
    <div className={styles.filters}>
      <label className={styles.search}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
        <input type="search" aria-label="회차 검색" placeholder={years.length ? "회차·시험일 검색" : "회차 검색"} value={query} onChange={event => changeFilter("q",event.target.value)} />
      </label>
      {!!years.length && <select aria-label="시험 연도" value={year} onChange={event => changeFilter("year",event.target.value)}>
        <option value="">전체 연도</option>
        {years.map(value => <option key={value} value={value}>{value}년</option>)}
      </select>}
    </div>
    <div className={styles.grid}>{visibleItems.map(item => <RoundCard key={item.id} item={item} />)}</div>
    {!visibleCount && <p className={styles.empty}>해당하는 회차가 없습니다. 검색 조건을 변경해 보세요.</p>}
  </section>;
}
