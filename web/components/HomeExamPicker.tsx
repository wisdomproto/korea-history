"use client";

import { useState } from "react";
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

export default function HomeExamPicker({ exams, kind }: { exams: HomeExamEntry[]; kind: "civil" | "cert" }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [limit, setLimit] = useState(8);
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
        <input type="search" aria-label={kind === "civil" ? "공무원 시험 검색" : "자격증 검색"}
          placeholder={kind === "civil" ? "직렬이나 시험 이름 검색" : "자격증 이름 검색"}
          value={query} onChange={event => { setQuery(event.target.value); setLimit(8); }}/>
      </label>
      <select aria-label={kind === "civil" ? "공무원 시험 구분" : "자격증 분야"} value={group}
        onChange={event => {setGroup(event.target.value);setLimit(8);}}>
        <option value="">전체 분야</option>
        {groups.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </div>
    <div className={styles.pickerTitle}><strong>{query || group ? "검색 결과" : "인기 시험"}</strong><span aria-live="polite">{matches.length.toLocaleString("ko-KR")}개 시험</span></div>
    <div className={styles.examTiles}>
      {ordered.slice(0,limit).map(exam => <Link href={exam.href} prefetch={false} key={exam.href} className={styles.examTile}>
        <span className={styles.tileIcon} aria-hidden>{exam.icon}</span>
        <span className={styles.tileText}><b>{exam.name}</b><small>{exam.questions ? `기출 ${exam.questions.toLocaleString("ko-KR")}문항` : exam.group}</small></span>
        <span aria-hidden>›</span>
      </Link>)}
    </div>
    {!ordered.length && <p className={styles.noResults}>일치하는 시험이 없어요. 다른 이름으로 검색해 보세요.</p>}
    {ordered.length > limit && <button type="button" className={styles.moreExams} onClick={() => setLimit(value => value + 16)}>시험 더 보기 <span>＋</span></button>}
  </div>;
}
