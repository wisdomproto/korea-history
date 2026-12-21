"use client";

import { useEffect, useRef } from "react";
import type { Exam, Question } from "@/lib/types";
import QuestionWithTracking from "@/components/QuestionWithTracking";
import {playNextSound} from "@/lib/sounds";
import {GameIcon} from "@/components/StudyGame";
import styles from "./atlas.module.css";

type AtlasQuestion = Question & { examNumber:number; exam:Exam };
interface Props {
  questions: AtlasQuestion[];
  question: AtlasQuestion;
  onSelect: (id:number)=>void;
  onClose: ()=>void;
  heading?: string;
}

export default function AtlasQuestionDialog({questions,question,onSelect,onClose,heading="역사 지도"}:Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const index = questions.findIndex(item=>item.id===question.id);
  useEffect(()=>{
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.showModal();
    return () => { document.body.style.overflow = previous; };
  },[]);
  useEffect(()=>{
    content.current?.scrollTo(0,0);
    dialog.current?.querySelector("nav [aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"});
  },[question.id]);
  return <dialog ref={dialog} className={styles.quizDialog} aria-label={heading+" 기출문제 풀기"} onClose={onClose} onClick={event=>{if(event.target===dialog.current)dialog.current?.close();}}>
    <header className={styles.quizHeader}>
      <div><p>{heading} · 기출 학습</p><h2>제{question.examNumber}회 {question.questionNumber}번</h2></div>
      <button onClick={()=>dialog.current?.close()} aria-label="기출문제 닫기">닫기 ✕</button>
    </header>
    <nav className={styles.quizNav} aria-label="연관 기출문제 선택">
      {questions.map(item=><button key={item.id} aria-pressed={item.id===question.id} onClick={()=>{playNextSound();onSelect(item.id)}}>{item.examNumber}회 {item.questionNumber}번</button>)}
    </nav>
    <div ref={content} className={styles.quizContent}>
      <QuestionWithTracking key={question.id} question={question} exam={question.exam} embedded hideRelatedNotes hideYouTubeInCard />
    </div>
    <footer className={styles.quizFooter}>
      <button disabled={index<=0} onClick={()=>{playNextSound();onSelect(questions[index-1].id)}}>‹ 이전 문제</button>
      <span>{index+1} / {questions.length}</span>
      <button disabled={index>=questions.length-1} onClick={()=>{playNextSound();onSelect(questions[index+1].id)}}>다음 문제 <GameIcon name="next" size={21}/></button>
    </footer>
  </dialog>;
}
