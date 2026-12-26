"use client";

import { useRouter, useSearchParams } from "next/navigation";
import SourceGallery from "../sources/SourceGallery";
import { IMJIN_NOTE } from "@/lib/imjin-links";
import { useEffect, useRef, useState } from "react";
import { IMJIN_GUIDES, SEQUENCE_QUESTIONS, imjinHref, type ImjinEvent } from "@/lib/imjin";
import type { ImjinQuestion } from "@/lib/imjin-data";
import LessonQuiz from "./LessonQuiz";
import { readAttempt } from "@/lib/study-attempt";
import MaterialReader from "./MaterialReader";
import { materials, relatedMaterials, type MaterialId } from "./materials";
import { dismiss, navigate } from "./lesson-navigation";
import styles from "./lesson.module.css";

interface Props {
  current: ImjinEvent;
  practice: ImjinQuestion[];
  atlas?: boolean;
  onRead?: () => void;
}

export default function LessonPractice({ current, practice, atlas, onRead }: Props) {
  const params = useSearchParams();
  const router = useRouter();
  const gallery = params.has("picture");
  const find = (id: number) => practice.find(item => item.question.id === id);
  const quiz = find(Number(params.get("quiz")));
  const review = find(Number(params.get("review")));
  const target = review ?? find(current.question);
  const materialIds = relatedMaterials[current.id];
  const material = materialIds.find(id => id === params.get("material"));
  const pair = SEQUENCE_QUESTIONS.filter(id => find(id));
  const group = params.get("pair") === "1" && quiz && pair.includes(quiz.question.id) ? pair : [];
  const [status, setStatus] = useState("");
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (quiz || material || gallery) return;
    if (trigger.current?.isConnected && !review) trigger.current.focus({ preventScroll: true });
    trigger.current = null;
    if (target) {
      const draft = readAttempt(target.question.id);
      setStatus(draft.submitted ? "정답과 해설 다시 보기" : draft.choice ? "이 문제 이어 풀기" : "사료로 기출 풀기");
    }
  }, [target, quiz, review, material, gallery]);

  function open(id: number, paired = false) {
    if (!material) trigger.current = document.activeElement as HTMLElement;
    navigate({ event: current.id, quiz: id, pair: paired ? 1 : null, review: null }, "quiz");
  }

  function showMaterial(id: MaterialId) {
    if (!material) trigger.current = document.activeElement as HTMLElement;
    const direct = material && window.history.state?.imjinLayer !== "material";
    navigate({ event: current.id, material: id }, direct ? undefined : "material", !!material);
  }

  function showEvidence() {
    if (!quiz) return;
    const eventId = IMJIN_GUIDES[quiz.question.id].event;
    if (atlas) {
      router.push(imjinHref(eventId) + "&review=" + quiz.question.id);
      return;
    }
    navigate({ event: eventId, quiz: null, material: null, compare: null, review: quiz.question.id, view: null }, "evidence");
    onRead?.();
  }

  function resume() {
    if (!review) return;
    dismiss("evidence", { quiz: review.question.id, review: null });
  }

  return <div className={atlas ? styles.atlasPractice : styles.practiceGroup}>
    <div className={styles.sources}>
      <h3>유물·기록 사진</h3>
      <div>
        {materialIds.map(id => <button key={id} onClick={() => showMaterial(id)} aria-haspopup="dialog">
          <img loading="lazy" src={"/imjin/" + id + (atlas ? "-thumb.webp" : ".jpg")} alt={materials[id].alt} />
          <span>{materials[id].title}</span>
        </button>)}
      </div>
    </div>
    {!atlas && material && gallery && <SourceGallery mode="material" note={IMJIN_NOTE} event={current.id}/>}
    {!atlas && <div className={styles.practice}>
      {target ? <>
        <p>{!review && current.id === "noryang" && "앞선 해전 · "}{target.exam.examNumber}회 {target.question.questionNumber}번 · {IMJIN_GUIDES[target.question.id].topic}</p>
        <button className={styles.primary} aria-haspopup="dialog" onClick={() => review ? resume() : open(target.question.id)}>
          {review ? "풀던 문제로 돌아가기" : status || "사료로 기출 풀기"} →
        </button>
      </> : <p>이 사건에 연결된 기출 자료를 불러오지 못했습니다.</p>}
      {!review && pair.length === 2 && <button className={styles.pair} aria-haspopup="dialog" onClick={() => open(pair[0], true)}>
        전후 순서 2문제 묶어서 풀기 →
      </button>}
    </div>}
    {material && !quiz && <MaterialReader event={current} material={material} item={target}
      enlarged={params.get("enlarge")} onSelect={showMaterial}
      compare={params.get("compare") === "1"}
      onCompare={() => navigate({ compare: params.get("compare") === "1" ? null : 1 },
        window.history.state?.imjinLayer === "material" ? "material" : undefined, true)}
      onEnlarge={enlarge => navigate({ enlarge }, "source")} onFold={() => dismiss("source", { enlarge: null })}
      onClose={() => dismiss("material", { material: null, compare: null, enlarge: null })}
      onQuiz={() => { if (target) open(target.question.id); }} />}
    {quiz && <LessonQuiz key={quiz.question.id} item={quiz} group={group} expanded={params.get("enlarge") === "large"}
      onQuestion={id => navigate({ quiz: id }, window.history.state?.imjinLayer === "quiz" ? "quiz" : undefined, true)}
      onClose={() => dismiss("quiz", { quiz: null, pair: null, enlarge: null })}
      onExpand={() => navigate({ enlarge: "large" }, "source")}
      onFold={() => dismiss("source", { enlarge: null })}
      onEvidence={showEvidence} />}
  </div>;
}
