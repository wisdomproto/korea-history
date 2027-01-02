"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { MenuExam as ExamType, MenuSubject as Subject } from "@/lib/exam-menu";
import { hasCivilNoteFor } from "@/lib/civil-notes-client";

interface Props {
  simple?: boolean;
  /** 현재 활성 시험 (드롭다운 라벨) */
  current: ExamType | null;
  /** 현재 활성 과목 slug (URL 기반, null이면 시험 단위) */
  currentSubjectSlug?: string | null;
  /** 모든 시험 (서버에서 전달) */
  examTypes: ExamType[];
  /** 모든 과목 (트리 leaf 라벨) */
  subjects: Subject[];
}

const CATEGORY_LABELS: Record<string, { label: string; icon: string }> = {
  civil: { label: "공무원", icon: "🏛️" },
  cert: { label: "자격증", icon: "🪪" },
  driver: { label: "운전", icon: "🚗" },
  corporate: { label: "인적성", icon: "🏢" },
  language: { label: "어학", icon: "🌐" },
};

export default function ExamSelector({ simple, current, currentSubjectSlug, examTypes, subjects }: Props) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {if (event.key === "Escape") setOpen(false);};
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", closeOnEscape);
    return () => {document.removeEventListener("mousedown", handler);document.removeEventListener("keydown",closeOnEscape);};
  }, [open]);

  // 자동 펼침: 현재 시험 카테고리 + 시험은 펼친 상태로 시작
  useEffect(() => {
    if (open && current) {
      setExpanded((prev) => new Set([...prev, current.category, current.id, ...(current.parentExamId ? [current.parentExamId] : [])]));
    }
  }, [open, current]);

  // 현재 과목 강조용
  const currentSubjId = currentSubjectSlug
    ? subjects.find((s) => s.slug === currentSubjectSlug)?.id
    : null;

  const subjectsById = new Map(subjects.map((s) => [s.id, s]));
  const subjectsBySlug = new Map(subjects.map((s) => [s.slug, s]));

  // 카테고리별 그룹화 — 자식 직렬 ExamType은 부모 아래 nested로만 보여주기 위해 top-level에서 제외
  const byCategory = examTypes
    .filter((e) => !e.parentExamId)
    .reduce<Record<string, ExamType[]>>((acc, e) => {
      (acc[e.category] ??= []).push(e);
      return acc;
    }, {});

  // parentId → children 매핑
  const childrenByParentId: Record<string, ExamType[]> = {};
  for (const e of examTypes) {
    if (e.parentExamId) (childrenByParentId[e.parentExamId] ??= []).push(e);
  }

  // 버튼은 "행동 신호"가 우선 — 현재 시험명을 박지 않고 "다른 시험 보기" 액션을 노출.
  // 현재 시험은 드롭다운 안에서 ● 마커로 강조되고, 페이지 자체에 이미 컨텍스트가 있음.
  const currentSubject = currentSubjectSlug ? subjectsBySlug.get(currentSubjectSlug) : null;
  // (참고용: 접근성 aria-label에 현재 컨텍스트 포함)
  const ariaContextLabel = current
    ? currentSubject && currentSubject.id !== current.id
      ? `현재 ${current.shortLabel} ${currentSubject.shortLabel} — 다른 시험 보기`
      : `현재 ${current.shortLabel} — 다른 시험 보기`
    : "시험 선택";

  const toggleNode = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={ariaContextLabel}
        className={simple ? "flex items-center gap-1 font-bold text-sm lg:text-base py-2 px-2 hover:text-blue-600" : "flex items-center gap-1.5 rounded-full border-2 bg-white pl-3 pr-2 py-1.5 text-sm font-bold text-[var(--gc-ink)] transition-colors hover:bg-[var(--gc-amber)] hover:text-white"}
        style={{
          borderColor: "var(--gc-amber)",
          letterSpacing: "-0.01em",
        }}
      >
        {!simple && <span aria-hidden className="hidden sm:inline text-[15px] leading-none">📚</span>}
        <span className="whitespace-nowrap"><span className="hidden min-[390px]:inline">다른 </span>시험</span>
        <span
          aria-hidden
          className={`ml-0.5 flex items-center justify-center rounded-full transition-transform ${open ? "rotate-180" : ""}`}
          style={{
            width: 20,
            height: 20,
            background: simple ? "transparent" : "var(--gc-amber)",
            color: simple ? "currentColor" : "#FFFFFF",
          }}
        >
          <svg width={simple ? 15 : 10} height={simple ? 15 : 10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      {open && (
        <div
          className="fixed left-2 right-2 top-[68px] sm:absolute sm:left-0 sm:right-auto sm:top-auto sm:mt-2 sm:w-[min(380px,90vw)] max-h-[75dvh] overflow-y-auto rounded-2xl border border-[var(--gc-hairline)] bg-white shadow-xl z-50"
          role="navigation" aria-label="시험 선택 목록"
        >
          <div className="p-2">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-xs font-mono uppercase tracking-wider text-[var(--gc-amber)] hover:bg-[var(--gc-bg)]"
            >
              ← 홈으로
            </Link>
            <div className="grid grid-cols-2 gap-1 mt-1">
              {[["한능검","/한능검"],["9급 공무원","/9급-공무원"],["자격증","/certificates"],["운전면허","/운전면허"]].map(([label,href]) =>
                <Link key={href} href={href} onClick={()=>setOpen(false)} className="rounded-lg border border-[var(--gc-hairline)] px-1 py-2.5 text-center text-xs font-bold hover:bg-[var(--gc-bg)]">{label}</Link>)}
            </div>
          </div>

          <div className="border-t border-[var(--gc-hairline)] p-2 pb-3 space-y-1">
            {Object.entries(byCategory).map(([categoryId, exams]) => {
              const cat = CATEGORY_LABELS[categoryId] ?? { label: categoryId, icon: "" };
              const isCatOpen = expanded.has(categoryId);
              return (
                <div key={categoryId}>
                  <button
                    type="button"
                    onClick={() => toggleNode(categoryId)} aria-expanded={isCatOpen}
                    className="w-full flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--gc-ink2)] hover:text-[var(--gc-ink)] hover:bg-[var(--gc-bg)] rounded-md"
                  >
                    <span className="text-[10px] w-3">{isCatOpen ? "▾" : "▸"}</span>
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                    <span className="ml-auto text-[10px]">{exams.length}</span>
                  </button>

                  {isCatOpen && (
                    <div className="ml-3 mt-1 space-y-0.5 border-l border-[var(--gc-hairline)] pl-2">
                      {exams.map((exam) => {
                        const isExamOpen = expanded.has(exam.id);
                        const isCurrent = current?.id === exam.id;
                        const childExams = childrenByParentId[exam.id] || [];
                        const isContainer = exam.isContainer && childExams.length > 0;

                        const allSubjects = [
                          ...exam.subjects.required,
                          ...(exam.subjects.selectable ?? []),
                        ];
                        const liveSubjects = allSubjects
                          .filter((r) => r.status === "live")
                          .map((r) => subjectsById.get(r.subjectId))
                          .filter((s): s is Subject => !!s);

                        const hasMultipleSubjects = liveSubjects.length > 1;
                        const isExpandable = isContainer || hasMultipleSubjects;

                        return (
                          <div key={exam.id}>
                            <div className="flex items-center">
                              {isExpandable ? (
                                <button
                                  type="button"
                                  onClick={() => toggleNode(exam.id)} aria-expanded={isExamOpen}
                                  className="flex items-center gap-1 px-1.5 py-1 text-[10px] text-[var(--gc-ink2)] hover:text-[var(--gc-ink)] rounded"
                                  aria-label={isExamOpen ? "접기" : "펼치기"}
                                >
                                  <span className="w-3">{isExamOpen ? "▾" : "▸"}</span>
                                </button>
                              ) : (
                                <span className="w-5" />
                              )}
                              <Link
                                href={exam.routes.main}
                                onClick={() => setOpen(false)}
                                className={`flex-1 flex items-center gap-1.5 rounded px-2 py-1 text-sm transition-colors ${
                                  isCurrent
                                    ? "bg-[#FED7AA]/40 text-[var(--gc-ink)] font-bold"
                                    : "text-[var(--gc-ink)] hover:bg-[var(--gc-bg)]"
                                }`}
                              >
                                <span>{exam.icon}</span>
                                <span className="flex-1 truncate">{exam.shortLabel}</span>
                                {isContainer ? (
                                  <span className="text-[10px] text-[var(--gc-ink2)]">
                                    {childExams.length}직렬
                                  </span>
                                ) : hasMultipleSubjects ? (
                                  <span className="text-[10px] text-[var(--gc-ink2)]">
                                    {liveSubjects.length}과목
                                  </span>
                                ) : null}
                                {isCurrent && (
                                  <span className="text-[var(--gc-amber)]">●</span>
                                )}
                              </Link>
                            </div>

                            {/* 직렬 nested (부모 컨테이너) — 직렬 클릭 가능 + 펼치면 과목까지 */}
                            {isContainer && isExamOpen && (
                              <div className="ml-7 mt-0.5 space-y-0.5 border-l border-[var(--gc-hairline)] pl-2 pb-1">
                                {childExams.map((c) => {
                                  const isCurrentChild = current?.id === c.id;
                                  const isChildOpen = expanded.has(c.id);
                                  const childRefs = [
                                    ...c.subjects.required,
                                    ...(c.subjects.selectable ?? []),
                                  ];
                                  const childLiveSubjects = childRefs
                                    .filter((r) => r.status === "live")
                                    .map((r) => subjectsById.get(r.subjectId))
                                    .filter((s): s is Subject => !!s);
                                  const childNoteCount = childLiveSubjects.filter((s) =>
                                    hasCivilNoteFor(s.label),
                                  ).length;
                                  return (
                                    <div key={c.id}>
                                      <div className="flex items-center">
                                        {childLiveSubjects.length > 0 ? (
                                          <button
                                            type="button"
                                            onClick={() => toggleNode(c.id)}
                                            className="flex items-center gap-1 px-1 py-0.5 text-[10px] text-[var(--gc-ink2)] hover:text-[var(--gc-ink)] rounded"
                                            aria-label={isChildOpen ? "접기" : "펼치기"}
                                          >
                                            <span className="w-3">{isChildOpen ? "▾" : "▸"}</span>
                                          </button>
                                        ) : (
                                          <span className="w-4" />
                                        )}
                                        <Link
                                          href={c.routes.main}
                                          onClick={() => setOpen(false)}
                                          className={`flex-1 flex items-center gap-1 rounded px-2 py-1 text-xs ${
                                            isCurrentChild
                                              ? "bg-[#FED7AA]/40 text-[var(--gc-ink)] font-bold"
                                              : "text-[var(--gc-ink2)] hover:text-[var(--gc-ink)] hover:bg-[var(--gc-bg)]"
                                          }`}
                                        >
                                          <span>{c.icon}</span>
                                          <span className="flex-1 truncate">{c.shortLabel}</span>
                                          {childNoteCount > 0 && (
                                            <span
                                              className="text-[8px] font-mono font-bold text-white bg-[#B45309] px-1 py-px rounded"
                                              title={`단권화 ${childNoteCount}개 완료`}
                                            >
                                              📝{childNoteCount}
                                            </span>
                                          )}
                                          <span className="text-[10px] text-[var(--gc-ink2)]">
                                            {childLiveSubjects.length}
                                          </span>
                                          {isCurrentChild && (
                                            <span className="text-[var(--gc-amber)]">●</span>
                                          )}
                                        </Link>
                                      </div>

                                      {isChildOpen && childLiveSubjects.length > 0 && (
                                        <div className="ml-6 mt-0.5 space-y-0.5 border-l border-[var(--gc-hairline)] pl-2 pb-1">
                                          {childLiveSubjects.map((s) => {
                                            const isCurrentSubj =
                                              isCurrentChild && currentSubjId === s.id;
                                            const hasNote = hasCivilNoteFor(s.label);
                                            // 한국사 통합: 한능검 콘텐츠로 직접 (redirect hop 절약)
                                            const isHistory = s.id === "korean-history";
                                            const href = isHistory
                                              ? "/exam"
                                              : `${c.routes.main}/${encodeURIComponent(s.slug)}/exam`;
                                            return (
                                              <Link
                                                key={s.id}
                                                href={href}
                                                onClick={() => setOpen(false)}
                                                className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] ${
                                                  isCurrentSubj
                                                    ? "bg-[#FED7AA]/40 text-[var(--gc-ink)] font-bold"
                                                    : hasNote
                                                      ? "text-[#B45309] font-semibold hover:bg-[#FFF7ED]"
                                                      : "text-[var(--gc-ink2)] hover:text-[var(--gc-ink)] hover:bg-[var(--gc-bg)]"
                                                }`}
                                              >
                                                <span className="flex-1 truncate">{s.label}</span>
                                                {hasNote && !isCurrentSubj && (
                                                  <span
                                                    className="text-[8px] font-mono font-bold text-white bg-[#B45309] px-1 py-px rounded"
                                                    title="단권화 노트 완료"
                                                  >
                                                    📝
                                                  </span>
                                                )}
                                                {isCurrentSubj && (
                                                  <span className="text-[var(--gc-amber)]">●</span>
                                                )}
                                              </Link>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* 과목 nested (직렬 또는 단일 ExamType) */}
                            {!isContainer && hasMultipleSubjects && isExamOpen && (
                              <div className="ml-7 mt-0.5 space-y-0.5 border-l border-[var(--gc-hairline)] pl-2 pb-1">
                                {liveSubjects.map((s) => {
                                  const isCurrentSubj = isCurrent && currentSubjId === s.id;
                                  const hasNote = hasCivilNoteFor(s.label);
                                  // 한국사 통합: 한능검 본인 외엔 한능검 콘텐츠로 직접
                                  const isHistory =
                                    s.id === "korean-history" && exam.id !== "korean-history";
                                  const href = isHistory
                                    ? "/exam"
                                    : `${exam.routes.main}/${encodeURIComponent(s.slug)}/exam`;
                                  return (
                                    <Link
                                      key={s.id}
                                      href={href}
                                      onClick={() => setOpen(false)}
                                      className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${
                                        isCurrentSubj
                                          ? "bg-[#FED7AA]/40 text-[var(--gc-ink)] font-bold"
                                          : hasNote
                                            ? "text-[#B45309] font-semibold hover:bg-[#FFF7ED]"
                                            : "text-[var(--gc-ink2)] hover:text-[var(--gc-ink)] hover:bg-[var(--gc-bg)]"
                                      }`}
                                    >
                                      <span className="flex-1 truncate">{s.label}</span>
                                      {hasNote && !isCurrentSubj && (
                                        <span
                                          className="text-[8px] font-mono font-bold text-white bg-[#B45309] px-1 py-px rounded"
                                          title="단권화 노트 완료"
                                        >
                                          📝
                                        </span>
                                      )}
                                      {isCurrentSubj && (
                                        <span className="text-[var(--gc-amber)]">●</span>
                                      )}
                                    </Link>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
