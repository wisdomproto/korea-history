"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { observePromo, type PromoPosition } from "@/lib/pdf-promo-views";
import { PDF_STORE_URL, PDF_BUNDLE, PDF_PRICE } from "@/lib/pdf-offer";
import styles from "./PdfPromo.module.css";

const books = {
  summary: { title: "한국사 요약노트", pages: 284, line: "시대별 개념 정리" },
  cram: { title: "초압축 암기노트", pages: 33, line: "시험 직전 총복습" },
};
type Edition = keyof typeof books;

function Cover({ edition, rail }: { edition: Edition; rail?: boolean }) {
  return <img className={styles[edition]} src={`/brand/history-${edition}.png`} alt="" width={587} height={830} loading={rail ? "lazy" : "eager"} decoding="async" />;
}

function StoreLink() {
  return <span className={styles.button}>스마트스토어 보기
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 13 13 3M4 3h9v9"/>
    </svg>
  </span>;
}

function usePromoLink(position: PromoPosition, style: string) {
  const ref = useRef<HTMLAnchorElement>(null);
  const path = usePathname();
  useEffect(() => {
    if (ref.current) return observePromo(ref.current, position);
  }, [path, position]);
  // GA4 linkClasses distinguishes tracked links from clicks before view tracking.
  return { ref, className: `pdf-v1-${position} ${style}`, href: PDF_STORE_URL, target: "_blank", rel: "noopener noreferrer" };
}

export default function PdfPromo({ className = "" }: { className?: string }) {
  const linkProps = usePromoLink("inline", styles.banner);
  return <aside className={`${styles.slot} ${className}`} aria-label="기출노트 PDF 광고">
    <a {...linkProps} aria-label="한능검 심화 한국사 요약노트 284쪽과 초압축 암기노트 33쪽 PDF 두 권, 전 과목 통합 이용권 3개월 포함 9,900원, 네이버 스마트스토어에서 보기 (새 창)">
      <span className={styles.pair} aria-hidden="true">
        <Cover edition="summary"/><Cover edition="cram"/>
      </span>
      <span className={styles.copy}>
        <span className={styles.tag}>한능검 심화 <i/> 두 권 세트</span>
        <strong>{PDF_BUNDLE} <span>{PDF_PRICE}</span></strong>
        <span className={styles.detail}>한국사 요약노트 <b>284쪽</b> <em>+</em> 초압축 암기노트 <b>33쪽</b></span>
      </span>
      <span className={styles.action}><StoreLink/></span>
    </a>
  </aside>;
}

export function BookRail({ edition }: { edition: Edition }) {
  const book = books[edition];
  const linkProps = usePromoLink(edition === "cram" ? "right" : "left",
    `${styles.rail} ${edition === "cram" ? styles.gold : ""}`);
  return <a {...linkProps}
    aria-label={`한능검 심화 ${book.title} ${book.pages}쪽 포함 PDF 두 권과 전 과목 통합 이용권 3개월 9,900원, 네이버 스마트스토어에서 보기 (새 창)`}>
    <span className={styles.tag}>한능검 심화</span>
    <strong>{book.line}</strong>
    <Cover edition={edition} rail/>
    <span>{book.title}</span>
    <small>{book.pages}쪽</small>
    <span className={styles.deal}>{PDF_BUNDLE} <b>{PDF_PRICE}</b></span>
    <StoreLink/>
  </a>;
}
