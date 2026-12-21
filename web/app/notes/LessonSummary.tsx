"use client";

import ShareButtons from "@/components/ShareButtons";
import NoteContent from "./[noteId]/NoteContent";
import styles from "./kings/kings.module.css";

export interface SummaryData {
  html: string;
  title: string;
  showHeading: boolean;
}

interface Props {
  data: SummaryData;
  label?: string;
  date?: string;
  clue?: string;
  count?: number;
  review?: boolean;
}

export default function LessonSummary({data, label, date, clue, count, review}: Props) {
  const context = label && <div className={styles.selectionInfo}>
    {date && <small>{date}</small>}
    <strong>{label.replace(/\s*\(시작 연대는 [^)]+\)$/, "")}</strong>
    {!!count && <span>{review ? "연관 복습" : "기출"} {count}문항</span>}
    {clue && <p>{clue}</p>}
  </div>;
  return <section>
      {data.showHeading && <h2 className="mb-4 font-serif-kr text-xl font-extrabold">단원 전체 정리</h2>}
      <NoteContent html={data.html} title={data.title} context={context}/>
      <div className="print:hidden"><ShareButtons title={data.title} description={data.title+" 핵심 암기 · 역사 지도 · 기출 훈련"} buttonText="요약노트 보기"/></div>
  </section>;
}
