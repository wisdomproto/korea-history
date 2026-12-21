"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { atlasChapterHref, withExamReturn } from "@/lib/atlas-navigation";
import { useContents } from "./NotesLayout";
import LessonTabs, { type View } from "./LessonTabs";
import styles from "./lesson-header.module.css";

interface Props {
  id: string;
  view: View;
  change: (next: View) => void;
  children?: ReactNode;
}

export function readingTop(lesson: HTMLElement | null) {
  return lesson?.querySelector<HTMLElement>("." + styles.header)?.getBoundingClientRect().bottom ?? 0;
}

export function scrollToLesson() {
  if (window.scrollY > 0) window.scrollTo({top:0, behavior:"instant"});
}

export default function LessonHeader({id, view, change, children}: Props) {
  const {notes, open, toggle} = useContents();
  const index = notes.findIndex(n => n.id === id);
  const note = notes[index];
  const params = useSearchParams();
  const bar = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const header = bar.current;
    const lesson = header?.parentElement;
    if (!header || !lesson) return;
    // Long titles can wrap when the sidebar opens or the reader zooms.
    const measure = () => {
      const top = parseFloat(getComputedStyle(header).top);
      lesson.style.setProperty("--lesson-content-top", Math.ceil(top + header.getBoundingClientRect().height) + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => {
      observer.disconnect();
      lesson.style.removeProperty("--lesson-content-top");
    };
  }, []);

  function neighbor(step: -1 | 1) {
    const item = notes[index + step];
    const label = step === -1 ? "이전 단원" : "다음 단원";
    const icon = <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
      <path d={step === -1 ? "M12 5l-5 5 5 5" : "M8 5l5 5-5 5"}/>
    </svg>;
    if (!item) return <button type="button" className={styles.arrow} aria-label={label} disabled>{icon}</button>;
    const href = view === "map" ? atlasChapterHref(item.id,params) : withExamReturn("/notes/"+item.id+"?view="+view,params);
    return <Link href={href} prefetch={false} className={styles.arrow} aria-label={label}
      title={label+" · "+item.title.replace(/\uFE0F/g,"").trim()}>{icon}</Link>;
  }

  return <header ref={bar} className={styles.header}>
    <div className={styles.chapter}>
      <h1>
        <span className={styles.era}>{note.eraLabel}</span>
        <svg className={styles.divider} viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m7 4 6 6-6 6"/>
        </svg>
        <span>{note.title.replace(/\uFE0F/g,"").trim()}</span>
      </h1>
      <nav className={styles.switcher} aria-label="단원 이동">
        {neighbor(-1)}
        <button type="button" className={styles.choose} onClick={toggle}
          aria-expanded={open} aria-controls={open ? "notes-list" : undefined}>
          <svg width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <path d="M3 5h.5M3 10h.5M3 15h.5M7 5h10M7 10h10M7 15h10"/>
          </svg>
          단원 변경
        </button>
        {neighbor(1)}
      </nav>
    </div>
    <div className={styles.viewRow}>
      <LessonTabs view={view} change={change}/>
      {children}
    </div>
  </header>;
}
