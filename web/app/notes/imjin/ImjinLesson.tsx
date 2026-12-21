"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { IMJIN_EVENTS, imjinEvent, type ImjinEvent } from "@/lib/imjin";
import type { ImjinQuestion } from "@/lib/imjin-data";
import LessonPractice from "./LessonPractice";
import WarLink from "./WarLink";
import { clearQuiz, navigate } from "./lesson-navigation";
import styles from "./lesson.module.css";

export default function ImjinLesson({ practice }: { practice: ImjinQuestion[] }) {
  const params = useSearchParams();
  const current = imjinEvent(params.get("event")) ?? IMJIN_EVENTS[0];
  const index = IMJIN_EVENTS.indexOf(current);
  const examOrigin = practice.find(item => item.question.id === Number(params.get("fromExam")));
  const panel = useRef<HTMLElement>(null);

  function select(event: ImjinEvent) {
    if (event.id !== current.id) navigate({ ...clearQuiz, card: null, event: event.id, atlasYear: null, atlasSource: null });
  }

  return <section className={styles.lesson} ref={panel} aria-label="임진왜란과 정유재란 단원 학습">
    <div className={styles.crumbs}>
      <strong>7년 전쟁의 흐름</strong>
      {examOrigin && <Link className={styles.backExam}
        href={params.get("fromStudy") === "1" ? "/study/session?resume=1" :
          "/exam/" + examOrigin.exam.examNumber + "/" + examOrigin.question.questionNumber + "?atlas=" + current.id}>
        ← 풀던 문제로
      </Link>}
    </div>
    <WarLink/>
    <nav className={styles.timeline} aria-label="임진왜란 연대표">
      {IMJIN_EVENTS.map(item => <button key={item.id} aria-pressed={current === item} onClick={() => select(item)}>
        <time>{item.year}년</time><span aria-hidden="true" />{item.title}
      </button>)}
    </nav>
    <div className={styles.mobileTimeline}>
      <button className={styles.small} aria-label="이전 사건" disabled={!index} onClick={() => select(IMJIN_EVENTS[index - 1])}>‹</button>
      <select aria-label="연도와 사건 선택" value={current.id} onChange={e => select(imjinEvent(e.target.value)!)}>
        {IMJIN_EVENTS.map(item => <option key={item.id} value={item.id}>{item.year}년 · {item.title}</option>)}
      </select>
      <button className={styles.small} aria-label="다음 사건" disabled={index === IMJIN_EVENTS.length - 1} onClick={() => select(IMJIN_EVENTS[index + 1])}>›</button>
    </div>
    <div className={styles.split}>
      <article className={styles.article} id={current.id}>
        <p className={styles.kicker}>{current.year}년 · {current.title}</p>
        <h2>{current.heading}</h2>
        {current.paragraphs.map(p => <p key={p}>{p}</p>)}
        <p className={styles.takeaway}>{current.takeaway}</p>
      </article>
      <aside className={styles.side} aria-live="polite">
        <p className={styles.kicker}>시험에 나오는 단서</p>
        <h2>사건 순서</h2>
        <ol className={styles.order}>{current.sequence.map(text => <li key={text}>{text}</li>)}</ol>
        <div className={styles.tags}>{current.tags.map(t => <span key={t}>{t}</span>)}</div>
        <LessonPractice current={current} practice={practice} onRead={() => panel.current?.scrollIntoView({ block: "start" })} />
      </aside>
    </div>
  </section>;
}
