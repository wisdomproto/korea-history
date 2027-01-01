"use client";

import type { ReactNode } from "react";
import styles from "./civil-paper.module.css";

export function StudyPaper({exam,subject,chapter,heading,children}:{exam:string;subject:string;chapter?:string;heading:string;children:ReactNode}) {
  async function print() {
    const images=Array.from(document.querySelectorAll<HTMLImageElement>("[data-civil-paper] img"));
    for(const image of images)image.loading="eager";
    await Promise.race([Promise.allSettled(images.map(image=>image.decode())),new Promise(resolve=>setTimeout(resolve,5000))]);
    window.print();
  }
  return <article className={styles.paper} data-civil-paper data-study-card>
    <div className={styles.titleBar} data-study-paper-heading>
      <div><div className={styles.brand}>기출노트 <span>{exam} · {subject}</span></div>
      <h2>{chapter&&<span className={styles.chapterNumber}>{chapter}</span>}{heading}</h2></div>
      <button type="button" className={styles.print} data-screen-only onClick={print}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6z"/><path d="M17 12h1"/></svg>A4 출력
      </button>
    </div>
    {children}
    <div className={styles.printFooter}>기출노트 · gcnote.co.kr</div>
  </article>;
}

export function StudyEmphasis({body,answer}:{body:string;answer:string}){
  if(!answer||answer.length>60||!body.includes(answer))return <>{body}</>;
  const pieces=body.split(answer);
  return <>{pieces.map((piece,i)=><span key={i}>{i>0&&<mark>{answer}</mark>}{piece}</span>)}</>;
}
