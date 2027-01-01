"use client";

import { useState } from "react";
import Link from "next/link";
import { Question, Exam } from "@/lib/types";
import QuestionWithTracking from "./QuestionWithTracking";
import NoteDrawer from "./NoteDrawer";
import type { RelatedNoteLink } from "./QuestionCard";
import game from "./study-game.module.css";
import { GameIcon } from "./StudyGame";

interface Props {
  nextAction?: {href:string;label:string};
  question: Question;
  exam: Exam;
  relatedNotes?: RelatedNoteLink[];
  noteSlug: string;
  conceptHref?: string;
  course: boolean;
  /** examSlug + subjectSlug for "전체 노트 페이지로" link. */
  notesIndexHref?: string;
}

/**
 * 공무원/자격증 시험용 학습 패널 — QuestionWithRelatedPanel(한능검) 구조 그대로,
 * 공무원 단원 styling 시스템에 맞춰 NoteDrawer extraCSS 활용.
 * Phase 1: 관련 단원 drawer만. SEO 학습자료는 별도 (era/category context 데이터 필요).
 */
export default function CivilLearnPanel({
  question,
  nextAction,
  exam,
  relatedNotes,
  noteSlug,
  conceptHref,
  course,
  notesIndexHref,
}: Props) {
  const [answered, setAnswered] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hasNotes = (relatedNotes ?? []).length > 0;

  return (
    <>
      <QuestionWithTracking
        question={question}
        nextAction={nextAction}
        exam={exam}
        relatedNotes={relatedNotes}
        onAnswered={() => setAnswered(true)}
        hideRelatedNotes={hasNotes}
      />

      {/* 정답 후: 통합 학습 박스 (단원 drawer trigger) */}
      {answered && hasNotes && (
        <section
          className={game.relatedPanel}
          aria-label="더 학습하기"
        >
          <header className={game.relatedHeader}>
            <div className="flex items-center gap-2">
              <GameIcon name="book" size={24}/>
              <h3 className="font-bold text-slate-900 text-[15px]">더 학습하기</h3>
            </div>
          </header>

          {conceptHref&&<Link className={game.relatedButton} href={conceptHref}><GameIcon name="book" size={28}/><div className="flex-1 min-w-0"><strong>핵심 개념 · 빈칸 도전</strong><p className="text-xs text-[var(--gc-subtle)]">이 문항과 연결된 개념 복습</p></div><span aria-hidden>›</span></Link>}
          <button
            onClick={() => setDrawerOpen(true)}
            className={game.relatedButton}
            aria-label="관련 단원 펼치기"
          >
            <GameIcon name="scroll" size={28}/>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-900 text-[14px]">
                관련 단원 ({(relatedNotes ?? []).length}편)
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                이 문제와 매칭되는 핵심 단원
              </div>
            </div>
            <svg
              className="w-4 h-4 text-amber-600 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </section>
      )}

      {/* Drawer */}
      {hasNotes && (
        <NoteDrawer
          notes={relatedNotes!}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          noteSlug={noteSlug} course={course}
          fullPageHref={
            notesIndexHref
              ? (note) => `${notesIndexHref}#topic-${note.sectionId}`
              : undefined
          }
        />
      )}
    </>
  );
}
