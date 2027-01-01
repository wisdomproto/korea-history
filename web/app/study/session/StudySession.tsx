"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "@/components/AuthProvider";
import Link from "next/link";
import {playNextSound} from "@/lib/sounds";
import QuestionCard, { type RelatedNoteLink } from "@/components/QuestionCard";
import type { Question } from "@/lib/types";
import { handleAnswerResult } from "@/lib/wrong-answers";
import { useCurrentExamSlug, useCurrentSubjectSlug } from "@/lib/exam-context";
import { RecordHeader, RecordMetrics, recordStyles } from "@/components/StudyRecordUI";
import styles from "@/components/question-page.module.css";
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
  const [finished,setFinished]=useState(false);
  const strip=useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = new URLSearchParams(window.location.search).get("resume") === "1" ? readStudyProgress() : null;
    const raw = saved ? JSON.stringify(saved.session) : sessionStorage.getItem("studySession");
    if (!raw) {
      router.replace("/study");
      return;
    }

    let session: StudySessionData;
    try {session=JSON.parse(raw);if(!Array.isArray(session.ids))throw Error();}catch{router.replace("/study");return;}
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

  useEffect(()=>{const selected=strip.current?.querySelector<HTMLElement>("[aria-current=step]");if(selected&&strip.current)strip.current.scrollTo({left:selected.offsetLeft-strip.current.clientWidth/2+selected.clientWidth/2,behavior:"instant"});},[current,loading]);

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

  const returnHref=sessionData?.reviewOwner!==undefined?"/wrong-answers":"/study";
  if(finished){
    const correct=questions.filter(q=>(q.acceptedAnswers??[q.correctAnswer]).includes(answers[q.id])).length;
    return <div className={recordStyles.page}>
      <RecordHeader eyebrow="한능검 · 맞춤 학습" title={`${title} 결과`} subtitle={`${progress}문항 채점 · ${total-progress}문항 미풀이`} action={{label:"학습 선택",href:returnHref}}/>
      <RecordMetrics items={[{label:"풀이한 문항",value:`${progress} / ${total}`},{label:"정답",value:correct,tone:"correct"},{label:"오답",value:progress-correct,tone:"wrong"},{label:"정답률",value:progress?Math.round(correct/progress*100)+"%":"—"}]}/>
      {progress<total&&<button className={recordStyles.primary} onClick={()=>{setCurrent(questions.findIndex(q=>answers[q.id]===undefined));setFinished(false);}}>남은 문항 이어 풀기</button>}
    </div>;
  }
  return (
    <div className={styles.page}>
      <section className={styles.header} aria-label="학습 진행">
        <div className={styles.titleRow}>
          <div className={styles.titleText}><p>{title}</p><h1>{current+1}번 <small>/ {total}문항</small><span className={styles.points}>{q.points}점</span></h1><span className={styles.detail}>제{q.examNumber}회 · {q.questionNumber}번</span></div>
          <button className={styles.rounds} onClick={()=>router.back()}>학습 나가기</button>
        </div>
        <div className={styles.progressRow}><span>풀이 진행</span><strong>{progress} / {total}</strong></div>
        <div className={styles.progress} role="progressbar" aria-label="풀이 진행" aria-valuenow={progress} aria-valuemax={total}><span style={{width:`${progress/total*100}%`}}/></div>
        <div className={styles.navigator}>
          <button aria-label="이전 번호 보기" onClick={()=>strip.current?.scrollBy({left:-220,behavior:"smooth"})}>‹</button>
          <div className={styles.numberStrip} ref={strip}>
            {questions.map((item,i)=><button key={item.id} aria-current={current===i?"step":undefined} data-answered={answers[item.id]!==undefined} aria-label={`${i+1}번${answers[item.id]!==undefined?" 풀이 완료":""}`} onClick={()=>goTo(i)}>{i+1}</button>)}
          </div>
          <button aria-label="다음 번호 보기" onClick={()=>strip.current?.scrollBy({left:220,behavior:"smooth"})}>›</button>
        </div>
      </section>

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
      <div className={styles.footer}>
        <button
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          className={styles.previous+" flex-1 disabled:opacity-40"}
        >
          이전
        </button>
        {current < total - 1 ? (
          <button
            onClick={() => goTo(current + 1)}
            className={styles.next+" flex-1"}
          >
            다음
          </button>
        ) : (
          <button
            onClick={() => { if (progress === total) {localStorage.removeItem(STUDY_PROGRESS_KEY);sessionStorage.removeItem("studySession");} setFinished(true);window.scrollTo({top:0,behavior:"smooth"}); }}
            className={styles.next+" flex-1"}
          >
            결과 보기
          </button>
        )}
      </div>
    </div>
  );
}
