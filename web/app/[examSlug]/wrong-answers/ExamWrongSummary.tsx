"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ReviewStatus, { useReviewState } from "@/components/ReviewStatus";
import {RecordHeader,RecordMetrics,RecordEmpty,recordStyles as styles} from "@/components/StudyRecordUI";
import PdfPromo from "@/components/PdfPromo";
import { getWrongAnswers, guestReviewCount } from "@/lib/wrong-answers";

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

interface SubjectWithCounts extends SubjectInfo {
  local: number;
  total: number;
  unresolved: number;
}

export default function ExamWrongSummary({
  exam,
  subjects,
}: {
  exam: ExamPlain;
  subjects: SubjectInfo[];
}) {
  const { version, status } = useReviewState();
  const [withCounts, setWithCounts] = useState<SubjectWithCounts[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const enriched = subjects.map<SubjectWithCounts>((s) => {
      const scope=s.id==="korean-history"?"한능검":exam.slug;
      const all = getWrongAnswers(scope, s.slug);
      return {
        ...s,
        local: guestReviewCount(scope,s.slug),
        total: all.length,
        unresolved: all.filter((a) => !a.resolved).length,
      };
    });
    setWithCounts(enriched);
    setMounted(status === "guest" || status === "saved" || status === "syncing");
  }, [exam.slug, subjects, version, status]);

  const withData = withCounts.filter((s) => s.total > 0 || s.local > 0);
  const empty = withCounts.filter((s) => s.total === 0 && !s.local);

  return <div className={styles.page}>
    <RecordHeader title="오답노트" eyebrow={exam.shortLabel} subtitle="과목별 오답과 복습 상태를 확인하세요." action={{label:"과목 선택",href:exam.routesMain+"#exam-subjects"}}/>
    <ReviewStatus/>
    {mounted&&<>
      <RecordMetrics items={[{label:"전체 오답",value:withCounts.reduce((sum,s)=>sum+s.total,0)},{label:"미해결",value:withCounts.reduce((sum,s)=>sum+s.unresolved,0),tone:"wrong"},{label:"해결",value:withCounts.reduce((sum,s)=>sum+s.total-s.unresolved,0),tone:"correct"}]}/>
      {!withCounts.length&&<RecordEmpty title="아직 오답 기록이 없어요" href={exam.routesMain+"#exam-subjects"} label="과목 선택"/>}
      {!!withCounts.length&&<section className={styles.panel}><h2>과목별 오답</h2><div className={styles.grid}>{[...withData,...empty].map(s=><Link key={s.id} href={s.id==="korean-history"?"/wrong-answers":`${exam.routesMain}/${encodeURIComponent(s.slug)}/wrong-answers`} className={`${styles.card} ${styles.recordLink}`}><strong>{s.label}{s.id==="korean-history"?" · 한능검 공통":""}</strong><span>{s.local?`가져오기 ${s.local}개`:`미해결 ${s.unresolved} · 해결 ${s.total-s.unresolved}`}</span><span>오답노트 보기 ›</span></Link>)}</div></section>}
    </>}
    <PdfPromo/>
  </div>;
}
