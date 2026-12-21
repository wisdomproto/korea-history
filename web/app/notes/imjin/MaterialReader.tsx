"use client";

import { useState } from "react";
import { objectComparisons } from "@/lib/imjin-sources";
import { examLabel } from "@/lib/source-types";
import { openSourcePicture } from "../sources/SourceGallery";
import PassageViewer from "@/components/PassageViewer";
import type { ImjinQuestion } from "@/lib/imjin-data";
import { IMJIN_GUIDES, type ImjinEvent } from "@/lib/imjin";
import { materials, relatedMaterials, type MaterialId } from "./materials";
import { useLessonDialog } from "./useLessonDialog";
import styles from "./lesson.module.css";

interface Props {
  event: ImjinEvent;
  item?: ImjinQuestion;
  material: MaterialId;
  compare: boolean;
  onCompare: () => void;
  enlarged: string | null;
  onSelect: (id: MaterialId) => void;
  onEnlarge: (id: string) => void;
  onFold: () => void;
  onClose: () => void;
  onQuiz: () => void;
}

export default function MaterialReader({ event, item, material, compare, onCompare, enlarged, onSelect, onEnlarge, onFold, onClose, onQuiz }: Props) {
  const { dialog, mounted } = useLessonDialog();
  const [failed, setFailed] = useState(false);
  const selected = materials[material];
  const ids = relatedMaterials[event.id];
  const exam = item ? item.exam.examNumber + "회 " + item.question.questionNumber + "번" : "";
  const source = "/imjin/" + material + ".jpg";
  return <dialog ref={dialog} className={styles.quiz} aria-label={event.title + " 관련 사료"}
    onCancel={e => { e.preventDefault(); if (!enlarged) onClose(); }}
    onClick={e => { if (e.currentTarget === e.target) onClose(); }}>
    <div className={styles.quizHead}>
      <div><p>{event.year}년 · {event.title} 관련 사료</p><h2>{selected.title}</h2></div>
      <button onClick={onClose} aria-label="사료 닫기" className={styles.small}>닫기 ×</button>
    </div>
    <div className={styles.quizScroll}>
      {ids.length > 1 && <div className={styles.materialTabs}>
        {ids.map(id => <button className={styles.small} key={id} aria-pressed={material === id} onClick={() => onSelect(id)}>
          {materials[id].title}
        </button>)}
      </div>}
      <div className={styles.materialGrid}>
        <div>
          <button className={styles.photo} aria-label={selected.title + " 확대"} onClick={() => onEnlarge("photo")}>
            <img src={source} alt={selected.alt} /><span>⤢ 크게 보기</span>
          </button>
          <div className={styles.credit}>
            <p>{selected.collection} · {selected.credit}</p>
            <a href={selected.source} target="_blank" rel="noreferrer">사진 출처 ↗</a>
            <a href={selected.license.url} target="_blank" rel="noreferrer">{selected.license.label} ↗</a>
          </div>
        </div>
        {compare && item ? <div className={styles.comparison}>
          <p className={styles.kicker}>기출문제 자료 · {exam}</p>
          <h3>{item.question.content}</h3>
          {item.question.imageUrl && !failed ? <button className={styles.photo} onClick={() => onEnlarge("exam")} aria-label="기출 자료 확대">
            <img src={item.question.imageUrl} onError={() => setFailed(true)} alt={IMJIN_GUIDES[item.question.id].source} />
            <span>⤢ 크게 보기</span>
          </button> : <p>{IMJIN_GUIDES[item.question.id].source}</p>}
          <p className={styles.caution}>{material === "diary" && item.question.id === 45024
            ? "기출의 일기는 시험용으로 구성한 지문입니다. 사진 속 『난중일기』와 구분하고, 지문에서 훼손된 부분 앞뒤의 지명을 찾아보세요."
            : selected.compare}</p>
        </div> : <div className={styles.interpretation}>
          <p className={styles.kicker}>{selected.type} · {selected.date}</p>
          <h3>{selected.prompt}</h3>
          <p>{selected.detail}</p>
          <p className={styles.caution}>{selected.caution}</p>
          <a href={selected.info} target="_blank" rel="noreferrer">관련 기관 해설 ↗</a>
        </div>}
      </div>
      <div className={styles.materialTabs}>
        <strong className={styles.kicker}>함께 볼 기출 지문</strong>
        {objectComparisons[material].map(id => <button key={id} className={styles.small}
          onClick={() => openSourcePicture(String(id))}>{examLabel(id)} 보기 →</button>)}
      </div>
    </div>
    {item && <div className={styles.quizActions}>
      <button className={styles.retry} aria-pressed={compare} onClick={onCompare}>{compare ? "사료 설명 보기" : "기출 자료와 비교"}</button>
      <button className={styles.primary} onClick={onQuiz}>{exam} 풀기 →</button>
    </div>}
    {mounted && enlarged && <PassageViewer dialogOnly onClose={onFold}
      src={enlarged === "exam" ? item?.question.imageUrl : source}
      label={enlarged === "exam" ? exam + " 문제 자료" : selected.title} />}
  </dialog>;
}
