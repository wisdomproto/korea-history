"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { NotebookBuddy } from "@/components/HomeIcons";
import PassageViewer from "@/components/PassageViewer";
import { createImageQuiz, quizPool, quizSourceHref, type ImageQuizCard, type ImageQuizQuestion, type QuizMode, type QuizCategory } from "@/lib/image-quiz";
import { imageAppearanceLabel, sourceKinds } from "@/lib/source-types";
import styles from "./image-quiz.module.css";

const categories = [
  {id: "all", label: "전체"},
  {id: "heritage", label: "유물·유적"},
  {id: "pictures", label: "그림·역사 사진"},
] as const;
const sizes = [5, 10, 20];

interface Answer {
  question: ImageQuizQuestion;
  selected: string;
}

export default function ImageQuiz({cards}: {cards: ImageQuizCard[]}) {
  const [mode, setMode] = useState<QuizMode>("exam");
  const [category, setCategory] = useState<QuizCategory>("all");
  const [size, setSize] = useState(10);
  const [questions, setQuestions] = useState<ImageQuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"setup" | "play" | "result">("setup");
  const [zoom, setZoom] = useState(false);
  const [imageError, setImageError] = useState(false);

  const pool = quizPool(cards, mode, category);
  const current = questions[index];
  const answered = answers[index];
  const correct = answers.filter(a => a.selected === a.question.card.title).length;
  const mistakes = answers.filter(a => a.selected !== a.question.card.title);
  let streak = 0;
  let bestStreak = 0;
  for (const answer of answers) {
    streak = answer.selected === answer.question.card.title ? streak + 1 : 0;
    bestStreak = Math.max(streak, bestStreak);
  }

  function start(selected = pool, count = size) {
    const round = createImageQuiz(selected, cards, count);
    if (!round.length) return;
    setQuestions(round);
    setAnswers([]);
    setIndex(0);
    setZoom(false);
    setImageError(false);
    setPhase("play");
  }

  function answer(value: string) {
    if (!current || answered || imageError) return;
    setAnswers(previous => previous.length !== index ? previous : [...previous, {question: current, selected: value}]);
  }

  function next() {
    if (!answered) return;
    setZoom(false);
    setImageError(false);
    if (index === questions.length - 1) setPhase("result");
    else setIndex(i => i + 1);
  }

  useEffect(() => {
    if (phase !== "play") return;
    function handleKey(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || zoom) return;
      if (event.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT|BUTTON|A/.test(event.target.tagName)) return;
      const choice = Number(event.key);
      if (choice >= 1 && choice <= 4) {
        if (!answered && current.options[choice - 1]) answer(current.options[choice - 1]);
      } else if (event.key === "Enter" && answered) {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const header = <header className={styles.header}>
    <Link href="/한능검" className={styles.back}>‹ 한능검</Link>
    <h1>사료 이미지 맞히기</h1>
    <Link href="/notes?gallery=1" className={styles.back}>사료 모아보기 →</Link>
  </header>;

  if (phase === "setup") {
    const previews = ["plate-42", "plate-47", "plate-168"].flatMap(id => cards.find(c => c.id === id) ?? []);
    return <div className={styles.game}>
      {header}
      <section className={styles.intro}>
        <div>
          <div className={styles.kicker}>한능검 이미지 퀴즈</div>
          <h2>사진 속 역사의<br/>주인공을 찾아라!</h2>
          <p>시험에 자주 등장하는 사료부터<br/>실제 사진으로 눈에 익혀 보세요.</p>
        </div>
        <div className={styles.heroCards} aria-hidden="true">
          {previews.map(card => <div key={card.id}><img src={card.src} alt=""/></div>)}
          <NotebookBuddy theme="history"/>
        </div>
      </section>
      <section className={styles.settings} aria-label="게임 설정">
        <h2>퀴즈 준비</h2>
        <fieldset><legend>출제 범위</legend>
          <div className={styles.modes}>
            <button aria-pressed={mode === "exam"} onClick={() => setMode("exam")}>
              <strong>기출 이미지</strong><span>실제 한능검 이미지 출제 확인 · {cards.filter(c => c.appearances.length).length}종</span>
            </button>
            <button aria-pressed={mode === "all"} onClick={() => setMode("all")}>
              <strong>전체 사료</strong><span>등록된 실제 사진과 그림 · {cards.length}종</span>
            </button>
          </div>
        </fieldset>
        <fieldset><legend>자료 종류</legend><div className={styles.chips}>
          {categories.map(item => <button key={item.id} aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>{item.label}</button>)}
        </div></fieldset>
        <fieldset><legend>문제 수</legend><div className={styles.chips}>
          {sizes.map(n => <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>{n}문제</button>)}
        </div></fieldset>
        <div className={styles.startRow}>
          <span>{pool.length}종 중 {Math.min(size, pool.length)}문제 랜덤 출제</span>
          <button className={styles.action} onClick={() => start()} disabled={!pool.length}>게임 시작 <span aria-hidden="true">→</span></button>
        </div>
      </section>
    </div>;
  }

  if (phase === "result") {
    const perfect = correct === questions.length;
    return <div className={styles.game}>
      {header}
      <section className={styles.result}>
        <div className={styles.resultBuddy}><NotebookBuddy theme="history" mood={perfect ? "win" : "retry"}/></div>
        <h2>{perfect ? "완벽한 사료 탐정!" : "사료 탐정의 첫걸음!"}</h2>
        <p>사진 퀴즈를 모두 풀었어요.</p>
        <div className={styles.resultStats}>
          <div><strong>{Math.round(correct / questions.length * 100)}<small>점</small></strong><span>점수</span></div>
          <div><strong>{correct}/{questions.length}</strong><span>정답</span></div>
          <div><strong>{bestStreak}</strong><span>최고 연속 정답</span></div>
        </div>
        <div className={styles.resultActions}>
          {!!mistakes.length && <button className={styles.action} onClick={() => start(mistakes.map(a => a.question.card), mistakes.length)}>틀린 {mistakes.length}문제 다시 풀기 →</button>}
          <button className={styles.secondary} onClick={() => start()}>새로운 문제 도전</button>
          <button className={styles.secondary} onClick={() => setPhase("setup")}>게임 설정</button>
        </div>
      </section>
      <section className={styles.review}>
        <h2>이번 라운드 복습</h2>
        {answers.map(({question, selected}) => <Link href={quizSourceHref(question.card)} target="_blank" key={question.card.id} className={styles.reviewItem}>
          <img src={question.card.src} alt=""/>
          <div><strong>{question.card.title}</strong><small>{question.card.caption}</small>{selected !== question.card.title && <small>내 답 · {selected}</small>}</div>
          <span className={selected === question.card.title ? styles.good : styles.bad}>{selected === question.card.title ? "정답" : "오답"} ↗</span>
        </Link>)}
      </section>
    </div>;
  }

  const card = current.card;
  const isCorrect = answered?.selected === card.title;
  const feedback = answered ? <section className={styles.feedback} aria-live="polite">
    <div className={styles.feedbackTop}>
      <span className={isCorrect ? styles.good : styles.bad}>{isCorrect ? "✓ 정답!" : "다음에는 꼭 맞혀봐요!"}</span>
      <strong>{card.title}</strong>
      <small>{card.caption}</small>
    </div>
    <p>{card.detail}</p>
    {!!card.appearances.length && <div className={styles.examLinks}>
      <strong>실제 이미지 출제 문제</strong>
      {card.appearances.map(a => <Link href={quizSourceHref(card, a.questionId)} target="_blank" key={a.questionId + "-" + (a.choice || 0)}>
        {imageAppearanceLabel(a)}{a.sameType ? " · 같은 유형·유적" : ""} ↗
      </Link>)}
    </div>}
    <Link href={quizSourceHref(card)} target="_blank" className={styles.detailLink}>사료 상세 및 출처 ↗</Link>
    <div className={styles.credit}>{card.credit} · <a href={card.source} target="_blank" rel="noreferrer">원본</a> · <a href={card.licenseUrl} target="_blank" rel="noreferrer">{card.license}</a></div>
  </section> : null;

  return <div className={styles.game}>
    {header}
    <div className={styles.playStats}>
      <div><span>문제</span><strong>{index + 1}<small> / {questions.length}</small></strong></div>
      <div><span>정답</span><strong>{correct}</strong></div>
      <div><span>연속 정답</span><strong>{streak} 🔥</strong></div>
      <button className={styles.exit} onClick={() => setPhase("setup")}>그만하기</button>
    </div>
    <div className={styles.progress} role="progressbar" aria-valuenow={answers.length} aria-valuemax={questions.length} aria-label="퀴즈 진행률">
      {questions.map((q, i) => <span key={q.card.id} className={i < answers.length ? answers[i].selected === q.card.title ? styles.progressCorrect : styles.progressWrong : i === index ? styles.progressCurrent : ""}/>)}
    </div>
    <section className={styles.playCard}>
      <div className={styles.imagePanel}>
        <div className={styles.imageHead}><span>{sourceKinds[card.kind]}</span><button onClick={() => setZoom(true)} disabled={imageError}>⤢ 확대</button></div>
        {imageError ? <div className={styles.loadError}>이미지를 불러오지 못했어요.<button onClick={() => setImageError(false)}>다시 불러오기</button></div> :
          <button className={styles.imageButton} aria-label="사료 이미지 확대" onClick={() => setZoom(true)}><img key={card.id} src={card.src} alt="맞혀야 할 사료 이미지" onError={() => setImageError(true)}/></button>}
      </div>
      <div className={styles.questionPanel}>
        <h2>이 사료의 이름은 무엇일까요?</h2>
        <div className={styles.options}>
          {current.options.map((option, i) => {
            const state = answered && option === card.title ? "correct" : answered && option === answered.selected ? "wrong" : undefined;
            return <button key={option} data-state={state} disabled={!!answered || imageError} onClick={() => answer(option)}>
              <span className={styles.number}>{i + 1}</span><span>{option}</span>
              {state && <span className={styles.answerIcon}>{state === "correct" ? "✓" : "✕"}</span>}
            </button>;
          })}
        </div>
        {!answered && <p className={styles.keyboard}>숫자 1~4 키로도 답을 고를 수 있어요.</p>}
        {answered && <button className={styles.action + " " + styles.next} onClick={next}>{index + 1 === questions.length ? "결과 보기" : "다음 문제"} →</button>}
      </div>
    </section>
    {feedback}
    {zoom && <PassageViewer dialogOnly src={card.src} label="사료 이미지" onClose={() => setZoom(false)}/>}
  </div>;
}
