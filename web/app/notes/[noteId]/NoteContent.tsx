"use client";

import { useRef, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import ShareButtons from "@/components/ShareButtons";
import PassageViewer from "@/components/PassageViewer";
import styles from "./note-tools.module.css";

interface NoteContentProps {
  html: string;
  title: string;
  diagram?:ReactNode;
  context?: ReactNode;
}

export default function NoteContent({ diagram, html, title, context }: NoteContentProps) {
  const [original,setOriginal]=useState(false);
  const illustrated=!!diagram&&!original;
  const [fontSize,setFontSize] = useState(17);
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("gcnote.summary.font"));
      if ([15,17,19].includes(saved)) setFontSize(saved);
    } catch { /* Storage may be disabled. */ }
  }, []);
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
        {diagram&&<div className={styles.folds}><button type="button" onClick={()=>setOriginal(!original)}>{illustrated?"기존 요약 보기":"도식 요약 보기"}</button></div>}
        {!illustrated&&/<details\b/i.test(html) && <div className={styles.folds}>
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
        <div className={styles.share}>
          <label className={styles.size} title="본문 글자 크기">
            <span aria-hidden="true">가</span>
            <select aria-label="본문 글자 크기" value={fontSize} onChange={e=>{
              setFontSize(Number(e.target.value));
              try {localStorage.setItem("gcnote.summary.font", e.target.value)} catch {}
            }}>
              <option value="15">작게 (15px)</option>
              <option value="17">기본 (17px)</option>
              <option value="19">크게 (19px)</option>
            </select>
          </label>
          <ShareButtons compact title={title} description={title+" 핵심 암기 · 역사 지도 · 기출 훈련"} buttonText="요약노트 보기"/>
        </div>
      </div>

      {illustrated&&<div style={{"--reading-size":fontSize+"px"} as React.CSSProperties}>{diagram}</div>}
      <div
        hidden={illustrated}
        ref={contentRef}
        data-note-body="" data-study-card
        style={{fontSize}}
        className={styles.reading+" note-content prose max-w-none"}
        onClick={e=>{if(e.target instanceof HTMLImageElement){e.preventDefault();setSelectedImage({src:e.target.currentSrc||e.target.src,label:e.target.alt||"요약노트 사료 이미지"});}}}
        onKeyDown={e=>{if(e.target instanceof HTMLImageElement&&(e.key==="Enter"||e.key===" ")){e.preventDefault();setSelectedImage({src:e.target.currentSrc||e.target.src,label:e.target.alt||"요약노트 사료 이미지"});}}}
        dangerouslySetInnerHTML={body}
      />
      {selectedImage&&<PassageViewer key={selectedImage.src} src={selectedImage.src} label={selectedImage.label} dialogOnly onClose={()=>setSelectedImage(null)}/>}
    </div>
  );
}
