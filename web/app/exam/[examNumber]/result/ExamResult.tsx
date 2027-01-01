"use client";

import { useState, useEffect } from "react";
import ResultCards from "@/components/ResultCards";
import { useAccount } from "@/components/AuthProvider";
import { getWrongAnswers } from "@/lib/wrong-answers";
import { saveExamRecord } from "@/lib/exam-history";
import { useCurrentExamSlug, useCurrentSubjectSlug } from "@/lib/exam-context";

interface Props {
  examNumber: number;
  questionTotal: number;
}

export default function ExamResult({ examNumber, questionTotal }: Props) {
  const { user, loading } = useAccount();
  const examSlug = useCurrentExamSlug();
  const subjectSlug = useCurrentSubjectSlug();
  const [stats, setStats] = useState<{
    total: number;
    correct: number;
    wrong: number;
    wrongByEra: Record<string, number>;
  } | null>(null);

  useEffect(() => {
    if (loading) return;
    let answeredCount = 0;
    let examWrong: {era: string}[] = [];
    if (user) {
      try {
        const score: Record<string,string|null> = JSON.parse(localStorage.getItem("gcnote:score:" + user.id + ":" + examNumber) || "{}");
        answeredCount = Object.keys(score).length;
        examWrong = Object.values(score).flatMap(era => era === null ? [] : [{ era }]);
      } catch {}
    } else {
      try { answeredCount = JSON.parse(localStorage.getItem("answered-" + examNumber) || "[]").length; } catch {}
      examWrong = getWrongAnswers(examSlug, subjectSlug).filter(a => a.examNumber === examNumber && !a.resolved);
    }
    const wrongByEra: Record<string, number> = {};
    for (const w of examWrong) {
      wrongByEra[w.era] = (wrongByEra[w.era] || 0) + 1;
    }

    const total = Math.max(answeredCount, examWrong.length);
    const correct = Math.max(total - examWrong.length, 0);
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    // Save to exam history
    if (total > 0) {
      saveExamRecord({ examNumber, score: correct, total, percentage, wrongByEra }, examSlug, subjectSlug);
    }

    setStats({
      total,
      correct,
      wrong: examWrong.length,
      wrongByEra,
    });
  }, [examNumber, examSlug, subjectSlug, loading, user?.id]);

  return <ResultCards title={`제${examNumber}회 결과`} eyebrow="한능검" stats={stats} questionTotal={questionTotal} firstHref={`/exam/${examNumber}/1`} listHref="/exam" wrongHref="/wrong-answers" recordHref="/my-record" history/>;
}
