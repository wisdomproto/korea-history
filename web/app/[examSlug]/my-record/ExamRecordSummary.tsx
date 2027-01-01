"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {RecordHeader,RecordMetrics,RecordEmpty,recordStyles as styles} from "@/components/StudyRecordUI";
import { getExamHistory, type ExamRecord } from "@/lib/exam-history";

interface ExamPlain {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
  routesMain: string;
}

interface SubjectInfo {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
}

interface SubjectStats extends SubjectInfo {
  attempts: number;
  avgPercentage: number;
  bestPercentage: number;
}

export default function ExamRecordSummary({
  exam,
  subjects,
}: {
  exam: ExamPlain;
  subjects: SubjectInfo[];
}) {
  const [stats, setStats] = useState<SubjectStats[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const enriched = subjects.map<SubjectStats>((s) => {
      const records: ExamRecord[] = getExamHistory(s.id==="korean-history"?"한능검":exam.slug, s.slug);
      const attempts = records.length;
      const totalScore = records.reduce((sum, r) => sum + r.score, 0);
      const totalAnswered = records.reduce((sum, r) => sum + r.total, 0);
      const avg = totalAnswered > 0 ? Math.round((totalScore / totalAnswered) * 100) : 0;
      const best = records.reduce((b, r) => (r.percentage > b ? r.percentage : b), 0);
      return {
        ...s,
        attempts,
        avgPercentage: avg,
        bestPercentage: best,
      };
    });
    setStats(enriched);
    setMounted(true);
  }, [exam.slug, subjects]);

  const withData = stats.filter((s) => s.attempts > 0);
  const empty = stats.filter((s) => s.attempts === 0);

  return <div className={styles.page}>
    <RecordHeader title="내 학습 기록" eyebrow={exam.shortLabel} subtitle="과목별 풀이 회차와 정답률" action={{label:"과목 선택",href:exam.routesMain+"#exam-subjects"}}/>
    {!mounted?<p className={styles.subtle}>기록 불러오는 중…</p>:<>
      <RecordMetrics items={[{label:"풀이한 과목",value:withData.length},{label:"풀이한 회차",value:stats.reduce((sum,s)=>sum+s.attempts,0)},{label:"최고 정답률",value:withData.length?Math.max(...withData.map(s=>s.bestPercentage))+"%":"—"}]}/>
      {!stats.length&&<RecordEmpty title="아직 학습 기록이 없어요" href={exam.routesMain+"#exam-subjects"} label="과목 선택"/>}
      {!!stats.length&&<section className={styles.panel}><h2>과목별 기록</h2><div className={styles.grid}>{[...withData,...empty].map(s=><Link key={s.id} href={s.id==="korean-history"?"/my-record":`${exam.routesMain}/${encodeURIComponent(s.slug)}/my-record`} className={`${styles.card} ${styles.recordLink}`}><strong>{s.label}{s.id==="korean-history"?" · 한능검 공통":""}</strong><span>{s.attempts?`${s.attempts}회차 · 평균 ${s.avgPercentage}% · 최고 ${s.bestPercentage}%`:"풀이 기록 없음"}</span><div className={styles.bar}><span style={{width:`${s.avgPercentage}%`}}/></div><span>내 기록 보기 ›</span></Link>)}</div></section>}
    </>}
  </div>;
}
