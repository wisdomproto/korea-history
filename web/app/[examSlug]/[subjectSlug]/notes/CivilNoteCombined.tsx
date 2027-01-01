"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import NotesShell from "@/components/notes/NotesShell";
import type { NoteGroup, NoteListItem, NotesShellMeta, BreadcrumbItem } from "@/components/notes/types";

interface TopicData {
  topicId: string;
  ord: number;
  title: string;
  keywords: string[];
  freq: number;
  chars: number;
  html: string;
}

interface Props {
  theme: "civil" | "cert";
  examLabel: string;
  examMain: string;
  subjectLabel: string;
  subjectSlug: string;
  noteSlug: string;
  noteStyle: string;
  topics: TopicData[];
  meta: { totalTopics: number; chars: number; subtitle: string };
  poolAvailable?:boolean;
}

const GROUP_COLORS = [
  "border-l-violet-500",
  "border-l-blue-500",
  "border-l-cyan-500",
  "border-l-emerald-500",
  "border-l-amber-500",
  "border-l-orange-500",
  "border-l-red-500",
  "border-l-pink-500",
  "border-l-purple-500",
  "border-l-teal-500",
];

/**
 * 단권화 노트의 모든 단원을 한 페이지에 accordion으로 노출. 한능검 NoteContent 패턴
 * 동일 — 마운트 시 모든 details 자동 펼침 + "전체 펼치기/닫기" 툴바.
 * 사이드바는 #topic-{id} 앵커로 같은 페이지 내 점프.
 * 개별 단원 URL `/civil-notes/{slug}/{topicId}`은 SEO/직접링크용으로 유지.
 */
export default function CivilNoteCombined({
  theme,
  examLabel,
  examMain,
  subjectLabel,
  subjectSlug,
  noteSlug,
  noteStyle,
  topics,
  meta,
  poolAvailable,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | undefined>(topics[0]?.topicId);

  // 마운트 시 모든 details 자동 펼침
  useEffect(() => {
    containerRef.current
      ?.querySelectorAll<HTMLDetailsElement>("details[data-civil-topic]")
      .forEach((d) => d.setAttribute("open", ""));
    // 펼치기 전의 접힌 높이로 계산한 링크 위치를 바로잡는다.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && containerRef.current?.contains(target)) {
      const frame = requestAnimationFrame(() => target.scrollIntoView({block:"start",behavior:"instant"}));
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  // 스크롤 스파이 — viewport 상단 근처에 들어온 단원을 active로
  useEffect(() => {
    if (!containerRef.current) return;
    const elements = Array.from(
      containerRef.current.querySelectorAll<HTMLElement>("details[data-civil-topic]"),
    );
    if (elements.length === 0) return;

    // rootMargin의 %는 화면 너비를 기준으로 하므로 고정 헤더 아래의 픽셀 위치를 사용한다.
    let observer: IntersectionObserver;
    const watch = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(() => {
        const current = elements.find(el => el.getBoundingClientRect().bottom > 152);
        if (current) setActiveId(current.id.replace(/^topic-/, ""));
      }, {rootMargin: `-152px 0px -${Math.max(0,window.innerHeight - 154)}px 0px`});
      elements.forEach(el => observer.observe(el));
    };
    watch();
    window.addEventListener("resize", watch);
    return () => {
      window.removeEventListener("resize", watch);
      observer.disconnect();
    };
  }, [topics.length]);

  const expandAll = useCallback(() => {
    containerRef.current
      ?.querySelectorAll<HTMLDetailsElement>("details[data-civil-topic]")
      .forEach((d) => d.setAttribute("open", ""));
  }, []);

  const collapseAll = useCallback(() => {
    containerRef.current
      ?.querySelectorAll<HTMLDetailsElement>("details[data-civil-topic]")
      .forEach((d) => d.removeAttribute("open"));
  }, []);

  // 사이드바 — 5개씩 그룹핑, 앵커 href
  const items: NoteListItem[] = topics.map((t) => ({
    id: t.topicId,
    ord: t.ord,
    title: t.title.replace(/^\d+\.\s*/, ""),
    href: `#topic-${t.topicId}`,
    keywords: t.keywords,
    freqCount: t.freq,
    charCount: t.chars,
  }));

  const groupSize = 5;
  const groups: NoteGroup[] = [];
  for (let i = 0; i < items.length; i += groupSize) {
    const groupNum = Math.floor(i / groupSize) + 1;
    const startOrd = i + 1;
    const endOrd = Math.min(i + groupSize, items.length);
    groups.push({
      key: `g${groupNum}`,
      label: `단원 ${startOrd}~${endOrd}`,
      items: items.slice(i, i + groupSize),
      colorClass: GROUP_COLORS[(groupNum - 1) % GROUP_COLORS.length],
    });
  }

  const shellMeta: NotesShellMeta = {
    eyebrow: examLabel,
    titleLead: subjectLabel,
    titleAccent: "요약노트",
    subtitle: `${meta.subtitle} · ${meta.totalTopics}단원${meta.chars ? ` · 약 ${Math.round(meta.chars / 100) * 100}자` : ""}`,
    quickActions: [
      {
        label: `📝 ${subjectLabel} 기출 풀기`,
        href: `${examMain}/${subjectSlug}/exam`,
        primary: true,
      },
      { label: `← ${examLabel} 메인`, href: examMain },
    ],
  };

  const breadcrumb: BreadcrumbItem[] = [
    { label: "홈", href: "/" },
    { label: examLabel, href: examMain },
    { label: `${subjectLabel} 요약노트` },
  ];

  // topic.style은 이미 `<style>...</style>` 래퍼를 포함하고 있어서 그대로 React <style>에 넣으면
  // <style><style>...</style></style> 중첩이 됨 → CSS 무시. 래퍼만 벗겨 raw CSS만 추출.
  // Windows에서 읽은 파일의 \r\n도 \n로 정규화 (hydration mismatch 방지).
  const cleanStyle = noteStyle
    .replace(/^[\s\S]*?<style[^>]*>/, "")
    .replace(/<\/style>[\s\S]*$/, "")
    .replace(/\r\n/g, "\n");

  return (
    <NotesShell theme={theme} meta={shellMeta} groups={groups} breadcrumb={breadcrumb} activeId={activeId}>
      {/* 노트 디자인 시스템 (cream/amber) — 원본 HTML 임베디드 스타일 적용 */}
      <style dangerouslySetInnerHTML={{ __html: `@scope (.civil-topic-body) { ${cleanStyle} }` }} />



      {/* Toolbar — 전체 펼치기/닫기 */}
      <div className="flex flex-wrap items-center gap-2 mb-4 relative">
        {poolAvailable&&<a className="rounded-lg bg-violet-100 text-violet-800 px-4 py-2 font-bold text-sm" href={`${examMain}/${subjectSlug}/notes?view=summary`}>← 기출 요약·빈칸 도전</a>}
        <button
          onClick={expandAll}
          className="flex items-center gap-1.5 rounded-full bg-[var(--gc-amber)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--exam-dark)] transition-colors shadow-sm"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
          전체 펼치기
        </button>
        <button
          onClick={collapseAll}
          className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
          전체 닫기
        </button>
      </div>

      {/* 단원 본문 — 모두 한 페이지, 각 단원 details */}
      <div ref={containerRef} className="space-y-4">
        {topics.map((t, idx) => {
          const accentColor = GROUP_COLORS[Math.floor(idx / groupSize) % GROUP_COLORS.length];
          return (
            <details
              key={t.topicId}
              id={`topic-${t.topicId}`}
              data-civil-topic data-study-card
              className={`rounded-2xl border-l-4 ${accentColor} border border-[var(--gc-hairline)] bg-white scroll-mt-36 group overflow-hidden shadow-sm hover:shadow-md transition-shadow open:shadow-md`}
            >
              <summary
                className="cursor-pointer list-none px-5 py-4 flex items-center gap-3 select-none transition-all bg-gradient-to-r from-white to-[var(--gc-bg)] group-open:from-[var(--gc-amber-soft)] group-open:to-white group-open:border-b group-open:border-[var(--gc-amber)]/20"
              >
                <span className="font-mono text-xs font-bold text-slate-400 group-open:text-[var(--gc-amber)] shrink-0">
                  {String(t.ord).padStart(2, "0")}
                </span>
                <span className="font-serif-kr text-lg md:text-xl font-black text-[var(--gc-ink)] group-open:text-[var(--exam-dark)] flex-1 min-w-0 leading-tight">
                  {t.title.replace(/^\d+\.\s*/, "")}
                </span>
                {t.freq > 0 && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--gc-amber)]/10 text-[var(--gc-amber)] shrink-0">
                    🔥 출제 {t.freq}회
                  </span>
                )}
                <svg
                  className="w-4 h-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180 group-open:text-[var(--gc-amber)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </summary>

              {/* topic.style이 자체 색상/테이블/뱃지 시스템 보유 — note-content 클래스 미사용 (덮어쓰기 방지) */}
              <div className="px-5 sm:px-6 py-5">
                <article className="civil-topic-body overflow-x-auto" dangerouslySetInnerHTML={{ __html: t.html }} />
              </div>
            </details>
          );
        })}
      </div>

      {/* 하단 액션 */}
      <nav className="mt-10 flex flex-wrap gap-3">
        <a
          href={`${examMain}/${subjectSlug}/exam`}
          className="rounded-full bg-[var(--gc-ink)] text-white px-5 py-2 text-sm font-bold hover:bg-[var(--gc-amber)]"
        >
          📝 {subjectLabel} 기출 풀기
        </a>
        <a
          href={examMain}
          className="rounded-full border border-[var(--gc-hairline)] bg-white px-5 py-2 text-sm font-bold text-[var(--gc-ink)]"
        >
          ← {examLabel} 메인
        </a>
      </nav>
    </NotesShell>
  );
}
