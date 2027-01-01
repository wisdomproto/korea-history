"use client";

import { useEffect,useState } from "react";
import Link from "next/link";
import styles from "@/app/home.module.css";

export type HomeExamEntry = {
  name: string;
  shortLabel: string;
  href: string;
  group: string;
  icon: string;
  questions: number;
  priority: number;
};

const normalize = (text: string) => text.replace(/[\s-]/g, "").toLowerCase();

export default function HomeExamPicker({ exams, kind }: { exams: HomeExamEntry[]; kind: "civil" | "cert" | "history" }) {
  const labels = kind === "history"
    ? {search:"한능검 회차 검색",placeholder:"응시 연도 또는 회차 검색",group:"시험 연도",all:"전체 연도",popular:"최근 회차",unit:"회차"}
    : kind === "civil"
      ? {search:"공무원 시험 검색",placeholder:"직렬이나 시험 이름 검색",group:"공무원 시험 구분",all:"전체 분야",popular:"인기 시험",unit:"시험"}
      : {search:"자격증 검색",placeholder:"자격증 이름 검색",group:"자격증 분야",all:"전체 분야",popular:"인기 시험",unit:"시험"};
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [limit, setLimit] = useState(8);
  useEffect(()=>{
    const restore=()=>{const params=new URLSearchParams(location.search);setQuery(params.get(kind+"Q")??"");setGroup(params.get(kind+"Group")??"");setLimit(Math.max(8,Math.min(exams.length,Number(params.get(kind+"Limit"))||8)));};
    restore();window.addEventListener("popstate",restore);return ()=>window.removeEventListener("popstate",restore);
  },[kind,exams.length]);
  function filter(nextQuery:string,nextGroup:string,nextLimit:number) {
    const url=new URL(location.href);
    [[kind+"Q",nextQuery],[kind+"Group",nextGroup],[kind+"Limit",nextLimit>8?String(nextLimit):""]].forEach(([key,value])=>value?url.searchParams.set(key,value):url.searchParams.delete(key));
    window.history.replaceState(null,"",url);setQuery(nextQuery);setGroup(nextGroup);setLimit(nextLimit);
  }
  const groups = [...new Set(exams.map(exam => exam.group))];
  const term = normalize(query);
  const matches = exams.filter(exam =>
    (!group || exam.group === group) &&
    (!term || normalize(exam.name + exam.shortLabel + exam.group).includes(term))
  );
  const ordered = [...matches].sort((a,b) => b.priority-a.priority || a.name.localeCompare(b.name,"ko"));

  return <div className={styles.picker}>
    <div className={styles.pickerControls}>
      <label className={styles.searchField}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
        <input type="search" aria-label={labels.search}
          placeholder={labels.placeholder}
          value={query} onChange={event => filter(event.target.value,group,8)}/>
      </label>
      <select aria-label={labels.group} value={group}
        onChange={event => filter(query,event.target.value,8)}>
        <option value="">{labels.all}</option>
        {groups.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </div>
    <div className={styles.pickerTitle}><strong>{query || group ? "검색 결과" : labels.popular}</strong><span aria-live="polite">{matches.length.toLocaleString("ko-KR")}개 {labels.unit}</span></div>
    <div className={styles.examTiles}>
      {ordered.slice(0,limit).map(exam => <Link href={exam.href} prefetch={false} key={exam.href} className={styles.examTile}>
        <span className={styles.tileIcon} aria-hidden>{exam.icon}</span>
        <span className={styles.tileText}><b>{exam.name}</b><small>{exam.questions ? `기출 ${exam.questions.toLocaleString("ko-KR")}문항` : exam.group}</small></span>
        <span aria-hidden>›</span>
      </Link>)}
    </div>
    {!ordered.length && <p className={styles.noResults}>일치하는 시험이 없어요. 다른 이름으로 검색해 보세요.</p>}
    {ordered.length > limit && <button type="button" className={styles.moreExams} onClick={() => filter(query,group,limit+16)}>{labels.unit} 더 보기 <span>＋</span></button>}
  </div>;
}
