"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { GameIcon } from "./StudyGame";
import styles from "./study-update.module.css";

const key = "gcnote.notice.diagram-challenge.v1";
const changes = [
  ["book", "한눈에 보는 전체 요약", "87개 단원의 흐름을 도식과 비교표로 정리했어요."],
  ["scroll", "연대표와 연결된 역사 지도", "시대별 영토 변화와 임진왜란의 전투를 따라가 보세요."],
  ["brush", "빈칸 도전과 2지선다", "답을 떠올리거나 두 보기 중 하나를 골라 보세요."],
  ["star", "헷갈린 것만 다시 풀기", "직접 표시한 단어와 2지선다 오답을 모아 복습해요."],
] as const;

export default function StudyUpdate() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    try {
      if (sessionStorage.getItem(key) || localStorage.getItem(key)) return;
    } catch { /* Browsers can disable storage. */ }
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function dismiss(permanent = false) {
    try {
      (permanent ? localStorage : sessionStorage).setItem(key, "1");
    } catch { /* Closing must work without storage. */ }
    ref.current?.close();
  }

  return (
    <dialog ref={ref} className={styles.notice} aria-labelledby="study-update-title"
      onCancel={() => dismiss()} onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
      <div>
        <div className={styles.hero}>
          <button type="button" className={styles.close} aria-label="업데이트 안내 닫기" onClick={() => dismiss()}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          <p>한능검 요약노트 대규모 업데이트</p>
          <h2 id="study-update-title">지도로 흐름을 읽고<br/><em>빈칸으로</em> 확인해요</h2>
          <div className={styles.mascot}><GameIcon name="tiger" size={134} /></div>
        </div>
        <div className={styles.body}>
          <ul>
            {changes.map(([icon,title,detail]) => (
              <li key={icon}>
                <GameIcon name={icon} size={41}/>
                <div><strong>{title}</strong><p>{detail}</p></div>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <Link href="/notes/s3-08?view=map&event=imjin" prefetch={false} onClick={() => dismiss()}>임진왜란 지도 보기</Link>
            <Link href="/notes/s1-11?view=board&sheet=2" prefetch={false} onClick={() => dismiss()}>빈칸 도전하기 →</Link>
          </div>
          <div className={styles.footer}>
            <button type="button" onClick={() => dismiss(true)}>이 안내 다시 보지 않기</button>
            <button type="button" onClick={() => dismiss()}>닫기</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
