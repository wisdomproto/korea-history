"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "@/components/AuthProvider";
import Link from "next/link";
import {playNextSound} from "@/lib/sounds";
import QuestionCard, { type RelatedNoteLink } from "@/components/QuestionCard";
import type { Question } from "@/lib/types";
import { handleAnswerResult } from "@/lib/wrong-answers";
import { useCurrentExamSlug, useCurrentSubjectSlug } from "@/lib/exam-context";
import { readStudyProgress, STUDY_PROGRESS_KEY, type StudySessionData } from "@/lib/study-progress";

interface StudyQuestion extends Question {
  examNumber: number;
  youtube?: { videoId: string; startSeconds: number; channelName: string } | null;
  relatedNotes?: RelatedNoteLink[];
}

export default function StudySession() {
  const account = useAccount();
  const router = useRouter();
  const examSlug = useCurrentExamSlug();
  const subjectSlug = useCurrentSubjectSlug();
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("학습");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [sessionData, setSessionData] = useState<StudySessionData | null>(null);

  useEffect(() => {
    const saved = new URLSearchParams(window.location.search).get("resume") === "1" ? readStudyProgress() : null;
    const raw = saved ? JSON.stringify(saved.session) : sessionStorage.getItem("studySession");
    if (!raw) {
      router.replace("/study");
      return;
    }

    const session: StudySessionData = JSON.parse(raw);
    setTitle(session.title);
    setSessionData(session);
    setAnswers(saved?.answers || {});

    fetch("/api/study/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: session.ids }),
    })
      .then((r) => {
        if (r.status === 429) {
          setBusy(true);
          return { questions: [] };
        }
        return r.json();
      })
      .then((data) => {
        const items: StudyQuestion[] = data.questions || [];
        setQuestions(items);
        const previousIndex = items.findIndex(q => q.id === saved?.currentQuestionId);
        setCurrent(Math.max(0, previousIndex));
      })
      .catch(() => router.replace("/study"))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    if (loading || !sessionData || !questions.length) return;
    localStorage.setItem(STUDY_PROGRESS_KEY, JSON.stringify({session:sessionData,currentQuestionId:questions[current]?.id,answers}));
  }, [loading,sessionData,questions,current,answers]);

  if (sessionData?.reviewOwner !== undefined && (account.loading || (sessionData.reviewOwner === null
    ? !account.preview || !!account.user
    : sessionData.reviewOwner !== account.user?.id || !account.membership?.is_premium))) {
    return <div className="py-12 text-center">{account.loading ? "계정 확인 중…" :
      <Link href="/wrong-answers">오답노트에서 다시 시작하기 →</Link>}</div>;
  }

  const handleAnswer = (selectedAnswer: number, isCorrect: boolean) => {
    const q = questions[current];
    handleAnswerResult(q.id, q.examId, q.examNumber, q.questionNumber, selectedAnswer,
      q.correctAnswer, isCorrect, q.content, q.era, q.category, q.points, examSlug, subjectSlug, undefined, q.acceptedAnswers);
    setAnswers(prev => ({...prev, [q.id]:selectedAnswer}));
  };

  const goTo = (idx: number) => {
    if (idx >= 0 && idx < questions.length) {
      playNextSound();
      setCurrent(idx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (busy) {
    return <div className="py-20 text-center">
      <p>문제 요청이 많아요. 잠시 후 다시 시도해 주세요.</p>
      <button className="mt-3 text-blue-700 font-bold" onClick={() => window.location.reload()}>다시 시도</button>
    </div>;
  }
  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block w-6 h-6 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-400 mt-3">문제를 불러오는 중...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-400 mb-4">문제를 찾을 수 없습니다.</p>
        <Link href="/study" className="text-indigo-500 font-semibold text-sm">
          학습하기로 돌아가기
        </Link>
      </div>
    );
  }

  const q = questions[current];
  const progress = questions.filter(q => answers[q.id] !== undefined).length;
  const total = questions.length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm font-semibold text-slate-400 hover:text-slate-600"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          나가기
        </button>
        <span className="text-xs font-bold text-slate-400">{title}</span>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-2xl font-black text-indigo-500">
            {current + 1}
            <span className="text-sm font-bold text-slate-300 ml-1">/ {total}</span>
          </span>
          <span className="text-xs font-semibold text-slate-400">
            {progress}문제 완료
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
            style={{ width: `${(progress / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Question navigator dots */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {questions.map((item, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all ${
              i === current
                ? "bg-indigo-500 text-white shadow-sm"
                : answers[item.id] !== undefined
                ? "bg-emerald-100 text-emerald-600"
                : "bg-slate-100 text-slate-400 hover:bg-slate-200"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Question info */}
      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-xl font-black text-indigo-500">
          제{q.examNumber}회 · {q.questionNumber}번
        </span>
        <span className="text-sm font-medium text-slate-400">
          [{q.points}점]
        </span>
      </div>

      {/* Question card */}
      <QuestionCard
        key={`${current}-${q.id}`}
        question={q}
        examNumber={q.examNumber}
        initialAnswer={answers[q.id]}
        onAnswerSubmit={handleAnswer}
        youtube={q.youtube}
        relatedNotes={q.relatedNotes}
      />

      {/* Navigation */}
      <div className="flex gap-2.5 mt-5 mb-4">
        <button
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-30 transition-colors"
        >
          이전
        </button>
        {current < total - 1 ? (
          <button
            onClick={() => goTo(current + 1)}
            className="flex-1 btn-primary !rounded-xl !py-3 text-sm"
          >
            다음
          </button>
        ) : (
          <button
            onClick={() => { if (progress === total) localStorage.removeItem(STUDY_PROGRESS_KEY); router.back(); }}
            className="flex-1 btn-primary !rounded-xl !py-3 text-sm"
          >
            완료
          </button>
        )}
      </div>
    </div>
  );
}
