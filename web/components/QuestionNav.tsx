"use client";

import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import { HomeIcon } from "./HomeIcons";
import styles from "./question-page.module.css";

interface QuestionNavProps {
  examNumber: number;
  currentQuestion: number;
  totalQuestions: number;
  title: string;
  listHref: string;
  baseHref: string;
  numbers?: number[];
  suffix?: string;
  scope?: string;
  points?: number;
  detail?: string;
  resultHref?: string;
  children?: React.ReactNode;
}

const ANSWERED_KEY_PREFIX = "answered-";
function getAnsweredSet(scope: number | string): Set<number> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(`${ANSWERED_KEY_PREFIX}${scope}`);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function markAnswered(scope: number | string, questionNumber: number) {
  if (typeof window === "undefined") return;
  try {
    const set = getAnsweredSet(scope);
    set.add(questionNumber);
    localStorage.setItem(`${ANSWERED_KEY_PREFIX}${scope}`, JSON.stringify([...set]));
  } catch {}
}

export default function QuestionNav({ examNumber, currentQuestion, totalQuestions, title, listHref, baseHref, numbers, suffix = "", scope, points, detail, resultHref, children }: QuestionNavProps) {
  const questionNumbers = numbers ?? Array.from({length: totalQuestions}, (_, index) => index + 1);
  const index = questionNumbers.indexOf(currentQuestion);
  const previous = questionNumbers[index - 1];
  const next = questionNumbers[index + 1];
  const href = (number: number) => `${baseHref}/${number}${suffix}`;
  const storageScope = scope ?? examNumber;
  const scrollRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLAnchorElement>(null);
  const [answered, setAnswered] = useState<Set<number>>(new Set());

  useEffect(() => {
    const update = () => setAnswered(getAnsweredSet(storageScope));
    update();
    window.addEventListener("answer-revealed", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("answer-revealed", update); window.removeEventListener("storage", update); };
  }, [storageScope]);

  useEffect(() => {
    const el = currentRef.current;
    const container = scrollRef.current;
    if (el && container) container.scrollTo({left: el.offsetLeft - container.clientWidth / 2 + el.clientWidth / 2, behavior: "instant"});
  }, [currentQuestion]);

  const completed = questionNumbers.filter(number => answered.has(number)).length;
  return <section className={styles.header} aria-label="문제 이동">
    <div className={styles.titleRow}>
      <div className={styles.titleText}>
        <p>{title}</p>
        <h1>{currentQuestion}번 <small>/ {totalQuestions}문항</small>{points !== undefined && <span className={styles.points}>{points}점</span>}</h1>
        {detail && <span className={styles.detail}>{detail}</span>}
      </div>
      <div className={styles.headerLinks}><Link href={listHref} className={styles.rounds}><HomeIcon name="grid"/> 전체 회차</Link>{resultHref && completed>0 && <Link href={resultHref} className={styles.rounds}>결과 보기</Link>}</div>
    </div>
    <div className={styles.progressRow}><span>풀이 진행</span><strong>{completed} / {questionNumbers.length}</strong></div>
    <div className={styles.progress} role="progressbar" aria-label="풀이 진행" aria-valuenow={completed} aria-valuemax={questionNumbers.length}><span style={{width:`${questionNumbers.length ? completed/questionNumbers.length*100 : 0}%`}}/></div>
    <div className={styles.navigator}>
      <button type="button" aria-label="문제 번호 왼쪽으로 이동" onClick={()=>scrollRef.current?.scrollBy({left:-220,behavior:"smooth"})}>‹</button>
      <div ref={scrollRef} className={styles.numberStrip}>
        {questionNumbers.map(number => <Link key={number} ref={number===currentQuestion?currentRef:undefined} href={href(number)} prefetch={false} aria-current={number===currentQuestion?"page":undefined} aria-label={`${number}번${answered.has(number)?" 풀이 완료":""}`} data-answered={answered.has(number)}>{number}</Link>)}
      </div>
      <button type="button" aria-label="문제 번호 오른쪽으로 이동" onClick={()=>scrollRef.current?.scrollBy({left:220,behavior:"smooth"})}>›</button>
    </div>
    <div className={styles.actions}>
      {previous !== undefined ? <Link href={href(previous)} className={styles.previous}>‹ 이전 문제</Link> : <span className={styles.disabled}>‹ 이전 문제</span>}
      {children && <div className={styles.share}>{children}</div>}
      {next !== undefined ? <Link href={href(next)} className={styles.next}>다음 문제 ›</Link> : <Link href={resultHref ?? listHref} className={styles.next}>{resultHref?"결과 보기":"전체 회차"} ›</Link>}
    </div>
  </section>;
}
