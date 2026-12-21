"use client";

import { useRef, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import PassageViewer from "@/components/PassageViewer";
import styles from "./note-tools.module.css";

interface NoteContentProps {
  html: string;
  title: string;
  context?: ReactNode;
}

export default function NoteContent({ html, title, context }: NoteContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [selectedImage, setSelectedImage] = useState<{src:string;label:string}|null>(null);

  // Render expanded sections even before hydration. Keep manual folds on re-render.
  const body = useMemo(() => ({
    __html: html.replace(/<details\b(?![^>]*\sopen(?:\s|=|>))/gi, "<details open"),
  }), [html]);
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.querySelectorAll("img").forEach(img=>{img.tabIndex=0;img.setAttribute("role","button");img.setAttribute("aria-label",`${img.alt||"노트 사진"} 확대`);img.style.cursor="zoom-in";});
    }
  }, [body]);

  const expandAll = useCallback(() => {
    if (!contentRef.current) return;
    contentRef.current.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
  }, []);

  const collapseAll = useCallback(() => {
    if (!contentRef.current) return;
    contentRef.current.querySelectorAll("details").forEach((d) => d.removeAttribute("open"));
  }, []);

  return (
    <div className="note-print-area">
      <h1 className="hidden print:block text-2xl font-bold mb-4">{title}</h1>
      {/* Toolbar */}
      <div className={styles.tools}>
        {context}
        {/<details\b/i.test(html) && <div className={styles.folds}>
          <button onClick={expandAll}>
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
            전체 펼치기
          </button>
          <button onClick={collapseAll}>
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
            전체 닫기
          </button>
        </div>}
        <button className={styles.print} onClick={() => { expandAll(); window.print(); }} aria-label="인쇄 / PDF 저장" title="인쇄 / PDF 저장">
          <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zM16 11.5h2"/>
          </svg>
          <span>인쇄 / PDF 저장</span>
        </button>
      </div>

      {/* Note HTML content */}
      <div
        ref={contentRef}
        data-note-body=""
        className="note-content prose prose-base sm:prose-sm max-w-none prose-p:leading-relaxed prose-li:leading-relaxed prose-td:text-sm prose-th:text-sm"
        onClick={e=>{if(e.target instanceof HTMLImageElement){e.preventDefault();setSelectedImage({src:e.target.currentSrc||e.target.src,label:e.target.alt||"요약노트 사료 이미지"});}}}
        onKeyDown={e=>{if(e.target instanceof HTMLImageElement&&(e.key==="Enter"||e.key===" ")){e.preventDefault();setSelectedImage({src:e.target.currentSrc||e.target.src,label:e.target.alt||"요약노트 사료 이미지"});}}}
        dangerouslySetInnerHTML={body}
      />
      {selectedImage&&<PassageViewer key={selectedImage.src} src={selectedImage.src} label={selectedImage.label} dialogOnly onClose={()=>setSelectedImage(null)}/>}
    </div>
  );
}
