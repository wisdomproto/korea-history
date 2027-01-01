"use client";

import { useState, useEffect, useMemo } from "react";
import { useReviewState } from "@/components/ReviewStatus";
import { useAccount } from "@/components/AuthProvider";
import Link from "next/link";
import { StatisticsConsent } from "@/components/AnswerStats";
import { getExamHistory, resetExamHistory, type ExamRecord } from "@/lib/exam-history";
import { getWrongAnswers, saveWrongAnswers, type WrongAnswer } from "@/lib/wrong-answers";
import { useCurrentExamSlug, useCurrentSubjectSlug } from "@/lib/exam-context";
import PdfPromo from "@/components/PdfPromo";
import {RecordHeader,RecordMetrics,RecordEmpty,recordStyles as styles} from "@/components/StudyRecordUI";

const ERA_ORDER = ["선사·고조선", "삼국", "남북국", "고려", "조선 전기", "조선 후기", "근대", "현대"];

function getBarColor(pct: number) {
  if (pct >= 80) return "bg-emerald-500";
  if (pct >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getPctColor(pct: number) {
  if (pct >= 80) return "text-emerald-600";
  if (pct >= 60) return "text-amber-600";
  return "text-red-500";
}

export default function MyRecord({label}:{label?:string} = {}) {
  const examSlug = useCurrentExamSlug();
  const subjectSlug = useCurrentSubjectSlug();
  const isHistory=examSlug==="한능검";
  const base=isHistory?"":"/"+encodeURIComponent(examSlug)+"/"+encodeURIComponent(subjectSlug);
  const examPath=base+"/exam";
  const { user, membership, preview, loading } = useAccount();
  const { version, status, owner } = useReviewState();
  const guestReview = preview && !loading && !user && !owner && status === "guest";
  const canReview = guestReview || (!!user && owner === user.id && !!membership?.is_premium && (status === "saved" || status === "syncing"));
  const [history, setHistory] = useState<ExamRecord[]>([]);
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setHistory(getExamHistory(examSlug, subjectSlug));
    setWrongAnswers(canReview ? getWrongAnswers(examSlug, subjectSlug) : []);
    setMounted(true);
  }, [examSlug, subjectSlug, canReview, version]);

  const stats = useMemo(() => {
    if (history.length === 0) return null;
    const totalScore = history.reduce((s, r) => s + r.score, 0);
    const totalAnswered = history.reduce((s, r) => s + r.total, 0);
    const avgPercentage = totalAnswered > 0 ? Math.round((totalScore / totalAnswered) * 100) : 0;
    const grade1Count = history.filter((r) => r.grade === "1급").length;
    const bestGrade = grade1Count > 0 ? "1급" : history.some((r) => r.grade === "2급") ? "2급" : history.some((r) => r.grade === "3급") ? "3급" : "—";

    return { avgPercentage, grade1Count, totalExams: history.length, bestGrade };
  }, [history]);

  const eraWeakness = useMemo(() => {
    const unresolved = wrongAnswers.filter((a) => !a.resolved);
    const byEra: Record<string, number> = {};
    for (const a of unresolved) byEra[a.era] = (byEra[a.era] || 0) + 1;
    return ERA_ORDER
      .filter((era) => byEra[era])
      .map((era) => ({ era, count: byEra[era] }))
      .sort((a, b) => b.count - a.count);
  }, [wrongAnswers]);

  const categoryWeakness = useMemo(() => {
    const unresolved = wrongAnswers.filter((a) => !a.resolved);
    const byCat: Record<string, number> = {};
    for (const a of unresolved) {
      const cat = a.category || "기타";
      byCat[cat] = (byCat[cat] || 0) + 1;
    }
    return Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  }, [wrongAnswers]);

  if (!mounted) {
    return <div className="py-20 text-center text-gray-400">로딩 중...</div>;
  }

  const unresolvedCount = wrongAnswers.filter((a) => !a.resolved).length;

  const reset = () => {
    if (!confirm(guestReview ? "이 기기의 풀이 기록과 오답을 초기화할까요?" : canReview ? "이 기기의 풀이 기록과 계정의 오답 기록을 초기화할까요? 같은 시험·과목의 오답이 모든 기기에서 삭제됩니다." : "풀이 기록만 초기화할까요? 오답 기록은 유지됩니다.")) return;
    resetExamHistory(examSlug, subjectSlug);
    if (user && isHistory) for (const key of Object.keys(localStorage)) {
      if (key.startsWith("gcnote:score:" + user.id + ":")) localStorage.removeItem(key);
    }
    if (canReview) saveWrongAnswers([], examSlug, subjectSlug, wrongAnswers);
    setHistory([]);setWrongAnswers([]);
  };
  const answered=history.reduce((sum,row)=>sum+row.total,0);
  const best=history.reduce((max,row)=>Math.max(max,row.percentage),0);
  const paperCounts=Object.entries(wrongAnswers.filter(a=>!a.resolved).reduce<Record<string,number>>((counts,a)=>{
    const key=a.paperId??String(a.examId);counts[key]=(counts[key]??0)+1;return counts;
  },{})).sort((a,b)=>b[1]-a[1]);
  return <div className={styles.page}>
    <RecordHeader title="내 학습 기록" eyebrow={label??(isHistory?"한능검":subjectSlug)} subtitle="풀이 기록과 정답률, 복습할 문제를 한 곳에서 확인하세요." action={{label:"기출 풀기",href:examPath}}>
      {(history.length>0||wrongAnswers.length>0)&&<button onClick={reset} className={styles.danger}>기록 초기화</button>}
    </RecordHeader>
    <RecordMetrics items={[{label:"풀이한 회차",value:history.length},{label:"채점한 문항",value:answered},{label:"평균 정답률",value:stats?stats.avgPercentage+"%":"—"},{label:"미해결 오답",value:canReview?unresolvedCount:"—",tone:"wrong"}]}/>
    {history.length===0&&unresolvedCount===0&&<RecordEmpty title="아직 풀이 기록이 없어요" description="기출문제를 풀면서 학습 기록을 쌓아 보세요." href={examPath}/>}
    {history.length>0&&<section className={styles.panel}><h2>시험 풀이 기록</h2><div className={styles.grid}>{history.map(record=>{
      const date=new Date(record.date).toLocaleDateString("ko-KR");
      const href=isHistory?`/exam/${record.examNumber}/result`:record.paperId?`${examPath}/${encodeURIComponent(record.paperId)}/result`:examPath;
      return <Link key={`${record.paperId??record.examNumber}-${record.date}`} href={href} className={`${styles.card} ${styles.recordLink}`}>
        <div className="flex justify-between items-start gap-2"><strong>{isHistory?`제${record.examNumber}회`:record.paperLabel??record.paperId??"기출 회차"}</strong><span className="shrink-0">{date}</span></div>
        <div className="flex justify-between gap-2"><span>정답 {record.score} / {record.total}문항{record.questionTotal?` · 전체 ${record.questionTotal}`:""}</span><strong>{record.percentage}%</strong></div>
        <div className={styles.bar}><span style={{width:`${record.percentage}%`}}/></div>
        <span>{isHistory?`${record.grade} 예상 · `:""}결과 보기 ›</span>
      </Link>;
    })}</div><p className={`${styles.subtle} mt-3`}>{isHistory?`최고 예상 급수 ${stats?.bestGrade??"—"} · `:""}최고 정답률 {best}%</p></section>}
    {canReview&&((isHistory&&(eraWeakness.length>0||categoryWeakness.length>0))||(!isHistory&&paperCounts.length>0))&&<section className={styles.panel}><h2>약점 분석</h2><div className={styles.grid}>
      {(isHistory?[{title:"시대별 오답",rows:eraWeakness.map(e=>[e.era,e.count] as [string,number])},{title:"유형별 오답",rows:categoryWeakness}]:[{title:"회차별 오답",rows:paperCounts.map(([id,count])=>[history.find(row=>row.paperId===id)?.paperLabel??id,count] as [string,number])}]).filter(group=>group.rows.length>0).map(group=><div className={styles.card} key={group.title}><h3 className="font-bold mb-3">{group.title}</h3>{group.rows.slice(0,5).map(([name,count])=><div key={name} className="mb-3"><div className="flex justify-between gap-2 text-sm mb-1"><span>{name}</span><strong className="text-rose-700 shrink-0">{count}문항</strong></div><div className={styles.bar}><span style={{width:`${count/group.rows[0][1]*100}%`,background:"#b33450"}}/></div></div>)}</div>)}
    </div></section>}
    <div className={styles.actions}><Link className={styles.secondary} href={base+"/wrong-answers"}>오답노트 {canReview?`(${unresolvedCount})`:"· 이용권 확인"}</Link><Link className={styles.primary} href={examPath}>기출 풀기</Link></div>
    <StatisticsConsent settings/><PdfPromo/>
  </div>;
}
