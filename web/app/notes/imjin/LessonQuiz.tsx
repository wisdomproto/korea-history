"use client";

import { useEffect, useRef, useState } from "react";
import PassageViewer from "@/components/PassageViewer";
import PdfPromo from "@/components/PdfPromo";
import AnswerStats, { StatisticsConsent, shareAnswer } from "@/components/AnswerStats";
import { useAnswerTracking } from "@/components/QuestionWithTracking";
import { getMarkedQuestionIds, toggleMarkedQuestion } from "@/lib/marked-questions";
import { IMJIN_GUIDES } from "@/lib/imjin";
import type { ImjinQuestion } from "@/lib/imjin-data";
import { useLessonDialog } from "./useLessonDialog";
import {playNextSound,playSelectSound,playCorrectSound,playWrongSound,playRetrySound,playMarkSound} from "@/lib/sounds";
import {recordResult} from "@/lib/quiz-streak";
import { useInviteAnswer } from "@/components/useInviteAnswer";
import { useGradeActivity } from "@/components/StudyActivity";
import {Combo,SoundSwitch,Verdict} from "@/components/StudyGame";
import styles from "./lesson.module.css";

import { readAttempt, writeAttempt, type Attempt } from "@/lib/study-attempt";

interface Props {
  item: ImjinQuestion;
  group: number[];
  expanded: boolean;
  onQuestion: (id: number) => void;
  onClose: () => void;
  onExpand: () => void;
  onFold: () => void;
  onEvidence: () => void;
}

export default function LessonQuiz({ item, group, expanded, onQuestion, onClose, onExpand, onFold, onEvidence }: Props) {
  const { question: q, exam } = item;
  const guide = IMJIN_GUIDES[q.id];
  const pos = group.indexOf(q.id);
  const { dialog, mounted } = useLessonDialog();
  const feedback = useRef<HTMLDivElement>(null);
  const [graded,setGraded]=useState<number>();
  const [run,setRun]=useState<number|null>(null);
  const [answer, setAnswer] = useState<Attempt>({ choice: 0, submitted: false });
  const [marked, setMarked] = useState(false);
  const [showText, setShowText] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const track = useAnswerTracking(q, exam);
  const recordInviteAnswer = useInviteAnswer();
  const countGrade = useGradeActivity();
  const label = "제" + exam.examNumber + "회 " + q.questionNumber + "번";
  const correct = answer.choice === q.correctAnswer;

  useEffect(() => {
    setGraded(undefined);
    setAnswer(readAttempt(q.id));
    setMarked(getMarkedQuestionIds().includes(q.id));
  }, [q.id]);

  function save(next: Attempt) {
    setAnswer(next);
    if (!writeAttempt(q.id, next)) setNotice("이 브라우저에서는 선택한 답을 저장할 수 없습니다.");
  }
  function grade() {
    if (!answer.choice || answer.submitted) return;
    countGrade();
    setGraded(q.id);
    const count=recordResult(String(q.id),correct);
    setRun(count);
    if(correct)playCorrectSound(!!count&&count%3===0);else playWrongSound();
    shareAnswer(q.id,answer.choice);
    void recordInviteAnswer(q.id,answer.choice);
    save({ ...answer, submitted: true });
    try { track(answer.choice, correct); }
    catch { setNotice("학습 기록을 저장하지 못했습니다. 이 창에서 해설을 확인하세요."); }
    requestAnimationFrame(() => feedback.current?.scrollIntoView({ block: "nearest" }));
  }
  function mark() {
    playMarkSound();
    try { setMarked(toggleMarkedQuestion(q.id)); }
    catch { setNotice("헷갈림 표시를 저장할 수 없습니다."); }
  }

  return <dialog ref={dialog} className={styles.quiz} aria-label={label + " 기출 풀이"} data-question-practice=""
    onCancel={e => { e.preventDefault(); if (!expanded) onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={styles.quizHead}>
      <div><p>한국사능력검정시험 · {q.points}점</p><h2>{label}</h2></div>
      <button className={styles.small} onClick={onClose} aria-label="문제 닫기">닫기 <span aria-hidden="true">×</span></button>
    </div>
    <div className={styles.quizScroll}>
      <div className="flex justify-between items-center px-4 py-1"><Combo/><SoundSwitch/></div>
      <h3>{q.content}</h3>
      <div className={styles.quizColumns}>
        <div className={styles.passage}>
          <div className={styles.passageBar}>
            <span>{showText || failed ? "자료 요약" : "문제 자료"}</span>
            <div>
              {q.imageUrl && <button onClick={() => { setShowText(!failed && !showText); setFailed(false); }}>
                {failed ? "다시 불러오기" : showText ? "원본 보기" : "글로 읽기"}
              </button>}
              <button onClick={onExpand}>크게 읽기</button>
            </div>
          </div>
          {q.imageUrl && !showText && !failed ?
            <button className={styles.sourceImage} onClick={onExpand} aria-label={label + " 자료 확대"}>
              <img src={q.imageUrl} onError={() => setFailed(true)} alt={guide.source}/>
            </button> :
            <p>{failed && <small>원본을 불러오지 못해 요약을 표시합니다.</small>}{q.passage || guide.source}</p>}
        </div>
        <div className={styles.answers} role="group" aria-label="정답 고르기">
          {q.choices.map((choice, i) => {
            const selected = answer.choice === i + 1;
            const right = answer.submitted && i + 1 === q.correctAnswer;
            return <button key={i} disabled={answer.submitted} aria-pressed={selected}
              className={right ? styles.right : selected && answer.submitted ? styles.wrong : ""}
              onClick={()=>{playSelectSound();save({ choice: i + 1, submitted: false })}}>
              <b>{i + 1}</b><span>{choice}</span>
              {right ? <small>정답</small> : answer.submitted && selected && <small>내 답</small>}
            </button>;
          })}
        </div>
      </div>
      {answer.submitted && <div ref={feedback} className={styles.feedback}>
        <Verdict right={correct} answer={q.correctAnswer} choice={answer.choice} points={q.points} animate={graded===q.id} run={graded===q.id?run:null}/>
        {!correct && <p>{guide.choices[answer.choice - 1]}</p>}
        <p>{guide.reason}</p>
      </div>}
      {answer.submitted?<AnswerStats key={q.id} id={q.id} correct={q.correctAnswer} selected={answer.choice}/>:<StatisticsConsent/>}
      {answer.submitted && <PdfPromo className="my-2" />}
      {notice && <p role="alert">{notice}</p>}
    </div>
    <div className={styles.quizActions}>
      <button className={styles.flag} aria-pressed={marked} onClick={mark}>{marked ? "★ 헷갈려 표시됨" : "☆ 헷갈려"}</button>
      {answer.submitted ? <>
        <button className={styles.retry} onClick={()=>{playRetrySound();save({ choice: 0, submitted: false })}}>다시 풀기</button>
        <button className={styles.primary} onClick={onEvidence}>근거 문단 보기 →</button>
      </> : <button className={styles.primary} disabled={!answer.choice} onClick={grade}>채점하기</button>}
    </div>
    {group.length > 1 && <div className={styles.quizNav}>
      <button className={styles.small} disabled={pos <= 0} onClick={()=>{playNextSound();onQuestion(group[pos - 1])}}>‹ 이전 문제</button>
      <span>{pos + 1} / {group.length}</span>
      <button className={styles.small} disabled={pos >= group.length - 1} onClick={()=>{playNextSound();onQuestion(group[pos + 1])}}>다음 문제 ›</button>
    </div>}
    {mounted && expanded && <PassageViewer src={failed || showText ? undefined : q.imageUrl} passage={q.passage || guide.source}
      label={label + " 문제 자료"} dialogOnly onClose={onFold}/>}
  </dialog>;
}
