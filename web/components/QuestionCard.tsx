"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import AnswerStats, { StatisticsConsent, shareAnswer } from "./AnswerStats";
import { Question } from "@/lib/types";
import AdSlot from "@/components/AdSlot";
import PdfPromo from "@/components/PdfPromo";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import game from "./study-game.module.css";
import {recordResult} from "@/lib/quiz-streak";
import { useInviteAnswer } from "./useInviteAnswer";
import { useGradeActivity } from "./StudyActivity";
import {Combo,GameIcon,SoundSwitch,Verdict} from "./StudyGame";
import { playRetrySound, playMarkSound, playSelectSound, playCorrectSound, playWrongSound } from "@/lib/sounds";
import PassageViewer from "@/components/PassageViewer";
import { getMarkedQuestionIds, toggleMarkedQuestion } from "@/lib/marked-questions";
import { historyRelevance } from "@/lib/history-relevance";
import { usePathname } from "next/navigation";
import { getExamSlugFromPath } from "@/lib/exam-context";
import { atlasHref, eventById, noteEvents } from "@/lib/atlas-navigation";
import { readAttempt, writeAttempt } from "@/lib/study-attempt";
import { IMJIN_NOTE, evidenceHref } from "@/lib/imjin";

export interface RelatedNoteLink {
  id: string;
  title: string;
  eraLabel: string;
  sectionId: string;
  /** Optional override URL. 한능검은 /notes/{id} 기본, CBT 단권화 단원은 /civil-notes/{slug}/{topicId} 명시 */
  href?: string;
}

interface YouTubeData {
  videoId: string;
  startSeconds: number;
  channelName: string;
}

interface QuestionCardProps {
  question: Question;
  examNumber?: number;
  initialAnswer?: number;
  onAnswerSubmit?: (selectedAnswer: number, isCorrect: boolean) => void;
  onRestore?: () => void;
  youtube?: YouTubeData | null;
  relatedNotes?: RelatedNoteLink[];
  /** Hide the in-card related notes link list (parent uses a drawer/panel instead) */
  hideRelatedNotes?: boolean;
  /** Hide the in-card YouTube embed (parent renders it elsewhere, e.g. page bottom) */
  hideYouTubeInCard?: boolean;
  embedded?: boolean;
  nextAction?: {href:string;label:string};
}

export default function QuestionCard({
  question,
  examNumber,
  initialAnswer,
  onAnswerSubmit,
  onRestore,
  youtube,
  relatedNotes,
  hideRelatedNotes,
  hideYouTubeInCard,
  embedded = false,
  nextAction,
}: QuestionCardProps) {
  const [selected, setSelected] = useState<number | null>(initialAnswer ?? null);
  const [revealed, setRevealed] = useState(initialAnswer !== undefined);
  const [graded,setGraded]=useState(false);
  const [run,setRun]=useState<number|null>(null);
  const [marked, setMarked] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const [atlasReturn, setAtlasReturn] = useState<string | null>(null);
  const pathname = usePathname();
  const recordInviteAnswer = useInviteAnswer();
  const countGrade = useGradeActivity();
  const studySession = pathname === "/study/session";
  const statsId = question.statsKey ?? (getExamSlugFromPath(pathname) === "한능검" ? question.id : null);
  const evidence = !embedded && getExamSlugFromPath(pathname) === "한능검"
    ? evidenceHref(question.id, studySession) : undefined;

  function saveDraft() {
    try {
      sessionStorage.setItem("gcnote-atlas-draft:" + question.id, JSON.stringify({ selected, revealed }));
    } catch {}
  }

  // The post-answer note drawer can also navigate to this same evidence.
  useEffect(() => {
    if (evidence && revealed && !studySession) saveDraft();
  }, [evidence, revealed, selected, studySession, question.id]);

  function rememberPosition() {
    if (!evidence) return saveDraft();
    const url = new URL(window.location.href);
    if (studySession) url.searchParams.set("resume", "1");
    else url.searchParams.set("atlas", new URL(evidence, url).searchParams.get("event")!);
    window.history.replaceState(null, "", url);
  }

  const atlasEvent = Array.from(new Set(relatedNotes?.flatMap(note => noteEvents(note.id))))
    .map(event => ({event,score:historyRelevance(event,question)})).filter(e=>e.score>0).sort((a,b)=>b.score-a.score)[0]?.event;

  const atlasUnit = getExamSlugFromPath(pathname) === "한능검"
    ? relatedNotes?.find(note => atlasEvent?.notes.includes(note.id))?.id ??
      relatedNotes?.find(note => /^s[1-7]-\d{2}$/.test(note.id))?.id
    : undefined;
  const mapLink = atlasUnit && atlasHref(atlasUnit, undefined, atlasEvent?.id) +
    `&returnExam=${examNumber}&returnQuestion=${question.questionNumber}`;

  useEffect(() => {
    setGraded(false);
    setMarked(getMarkedQuestionIds().includes(question.id));
    if (embedded) {
      const answer = readAttempt(question.id);
      setSelected(answer.choice || null);
      setRevealed(answer.submitted);
      return;
    }
    const params=new URLSearchParams(window.location.search);
    const atlasId=params.get("atlas");
    if(atlasId&&eventById(atlasId)&&params.has("atlasYear")){
      const state=new URLSearchParams({event:atlasId,year:params.get("atlasYear")??"",period:params.get("atlasPeriod")??"전체",tab:"source",source:params.get("atlasSource")??String(question.id)});
      setAtlasReturn(`/notes/atlas?${state}`);
    }else setAtlasReturn(null);
    if(params.has("atlas")){
      const key=`gcnote-atlas-draft:${question.id}`;
      try {
        const raw = sessionStorage.getItem(key);
        if (raw) {
          const draft = JSON.parse(raw);
          setSelected(draft.selected);
          setRevealed(Boolean(draft.revealed));
          if (draft.revealed) onRestore?.();
          sessionStorage.removeItem(key);
        }
      } catch {}
    }
  }, [question.id, embedded]);

  const handleSelect = (choiceNum: number) => {
    if (revealed) return;
    if (embedded) writeAttempt(question.id, {choice: choiceNum, submitted: false});
    setSelected(choiceNum);
    playSelectSound();
  };

  const handleReveal = () => {
    if (selected === null || revealed) return;
    countGrade();
    if (statsId) shareAnswer(statsId,selected);
    if (statsId) void recordInviteAnswer(statsId,selected);
    if (embedded) writeAttempt(question.id, {choice: selected, submitted: true});
    setRevealed(true);
    const isCorrect = selected !== null && (question.acceptedAnswers ?? [question.correctAnswer]).includes(selected);
    setGraded(true);
    const count=recordResult(String(question.statsKey??question.id),isCorrect);
    setRun(count);
    if(isCorrect)playCorrectSound(!!count&&count%3===0);else playWrongSound();
    onAnswerSubmit?.(selected, isCorrect);
  };

  useEffect(() => {
    if (graded && revealed && feedbackRef.current) {
      const timer=setTimeout(() => {
        feedbackRef.current?.firstElementChild?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth", block: "center" });
      }, 75);
      return ()=>clearTimeout(timer);
    }
  }, [revealed,graded]);

  const isCorrect = selected !== null && (question.acceptedAnswers ?? [question.correctAnswer]).includes(selected);

  return (
    <div className={`${game.round} ${nextAction ? game.pageCard : ""}`} data-question-practice="">
      {(examNumber===undefined||question.archiveSource)&&<div className={game.hud}><Combo/><SoundSwitch/></div>}
      {examNumber !== undefined && !question.archiveSource && (
        <div className={game.hud}>
          <Combo/>
          <button type="button" aria-pressed={marked} onClick={()=>{playMarkSound();setMarked(toggleMarkedQuestion(question.id))}} className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${marked?"border-amber-300 bg-amber-100 text-amber-800":"border-slate-200 text-slate-600 bg-white"}`}>
            <span className={marked?"":"grayscale opacity-60"}><GameIcon name="star" size={21}/></span> {marked ? "표시됨" : "헷갈려"}
          </button>
          <SoundSwitch/>
          {!embedded&&<Link href={question.answerSource ? "/board/suggestion/write" : `/board/suggestion/write?examNumber=${examNumber}&questionNumber=${question.questionNumber}`} className={game.report}>문제 오류 제보</Link>}
        </div>
      )}
      {!embedded && examNumber !== undefined && (atlasReturn || (evidence ? revealed : mapLink)) && (
        <Link href={atlasReturn ?? evidence ?? mapLink!}
          onNavigate={rememberPosition}
          className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2.5 text-xs font-bold text-teal-800">
          <span>{atlasReturn ? "← 보던 역사 지도와 사료로 돌아가기" : evidence ? "요약노트와 지도에서 근거 확인하기" : "연대표 · 역사 지도에서 관련 노트 보기"}</span><span>→</span>
        </Link>
      )}
      {question.archiveSource && <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-teal-50 px-3 py-2 text-xs text-teal-900">
        <span>고급 기출 · 이 문제의 풀이 기록은 오답노트에 저장되지 않아요.</span>
        <a className="font-bold underline" href={question.archiveSource} target="_blank" rel="noopener noreferrer">출처 확인 ↗</a>
      </div>}
      {question.reviewNotice && <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-slate-800">
        <p>{question.reviewNotice.message}</p>
        {revealed && question.reviewNotice.detail && <p className="mt-1">{question.reviewNotice.detail}</p>}
        {question.reviewNotice.sourceUrl && <a href={question.reviewNotice.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-bold text-teal-800 underline">검수 근거 확인 ↗</a>}
      </div>}
      <p className={game.questionText}>
        {question.content}
      </p>
      {question.sourceUrl && <div className="mb-3 text-xs text-slate-600"><a href={question.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-teal-800 underline">{question.sourceUrl.includes("q-net.or.kr")?"한국산업인력공단 Q-Net 공식 문제지 · 공공누리 제1유형":question.sourceUrl.includes("SPC3_PRBLM_CRANS")?"소방청 공식 문제지":question.sourceUrl.includes("SPC1_PRBLM_CRANS")||question.sourceUrl.includes("public.jinhakapply.com/PoliceV2")?"경찰청 공식 문제지":question.sourceUrl.includes("license.kacta.or.kr")?"한국세무사회 공식 문제지":question.sourceUrl.includes("gosi.kr")?"인사혁신처 국가공무원 채용시스템 공식 문제지":"공식 문제지 출처"} ↗</a><p className="mt-1">원본 이미지에서 지문과 선지를 확인하세요.</p></div>}

      {question.missingSharedPassage && <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-slate-800">
        <p>저장된 문제에 공통 지문이 빠져 있습니다. 원래 {question.missingSharedPassage.originalNumber}번 문제를 함께 확인해 주세요.</p>
        <a className="mt-1 inline-block font-bold text-teal-800 underline" href={question.missingSharedPassage.url} target="_blank" rel="noopener noreferrer">공통 지문 열기 (외부 기출 자료) ↗</a>
      </div>}

      {/* Passage image */}
      <PassageViewer src={question.imageUrl} passage={question.passage} label={`${question.answerSource ? question.content : "제"+(examNumber??"")+"회"} ${question.questionNumber}번 문제 자료`} fullQuestion={question.fullQuestionImage} />
      {question.imageUrls?.filter(src => src !== question.imageUrl).map((src, index) => (
        <PassageViewer key={src} src={src} label={`${question.questionNumber}번 추가 자료 ${index + 1}`} />
      ))}

      {/* Choices */}
      <div className={question.fullQuestionImage && !question.choices.some(Boolean) && !question.choiceImages?.some(Boolean) ? `${game.compactChoices} grid ${question.choiceCount === 5 ? "grid-cols-5" : "grid-cols-4"} gap-2 mb-4` : "space-y-2 mb-4"}>
        {question.choices.slice(0,question.choiceCount).map((choice, i) => {
          const choiceNum = i + 1;
          const isChoiceCorrect = (question.acceptedAnswers ?? [question.correctAnswer]).includes(choiceNum);
          const isSelected = selected === choiceNum;
          const choiceImages = question.choiceImageUrls?.[i] ?? (question.choiceImages?.[i] ? [question.choiceImages[i]!] : []);

          let btnClass = "choice-btn";
          let badgeClass = "choice-badge choice-badge-default";
          const badgeContent = <span>{choiceNum}</span>;
          let textClass = "text-slate-700";
          let extraClass = "";

          if (revealed) {
            if (isChoiceCorrect) {
              btnClass = "choice-btn choice-btn-correct";
              badgeClass = "choice-badge choice-badge-correct";
              textClass = "text-emerald-700 font-bold";
              extraClass = "animate-pop";
            } else if (isSelected && !isChoiceCorrect) {
              btnClass = "choice-btn choice-btn-wrong";
              badgeClass = "choice-badge choice-badge-wrong";
              textClass = "text-red-800";
              extraClass = "animate-shake";
            } else {
              btnClass = "choice-btn choice-btn-dimmed";
              badgeClass = "choice-badge choice-badge-default";
              textClass = "text-slate-600";
            }
          } else if (isSelected) {
            btnClass = "choice-btn choice-btn-selected";
            badgeClass = "choice-badge choice-badge-selected";
            textClass = "text-emerald-700 font-semibold";
          }

          return (
            <button
              key={i}
              style={!choice && !choiceImages.length ? {justifyContent:"center",gap:2,padding:"10px 0"} : undefined}
              onClick={() => handleSelect(choiceNum)}
              disabled={revealed}
              aria-pressed={isSelected} className={`${btnClass} ${graded?extraClass:""}`}
            >
              <div className={badgeClass}>{badgeContent}</div>
              <div className={choice || choiceImages.length ? "flex-1 min-w-0" : "sr-only"}>
                {choiceImages.map((src, index) => (
                  <img
                    key={src}
                    src={src}
                    alt={`보기 ${choiceNum}${choiceImages.length > 1 ? ` 자료 ${index + 1}` : ""}`}
                    className="mb-2 max-w-full max-h-[240px] object-contain rounded-lg"
                    loading="lazy"
                  />
                ))}
                <span className={`${game.choiceText} ${textClass}`}>
                  {choice}
                </span>
              </div>
              {revealed&&(isChoiceCorrect||isSelected)&&<GameIcon name={isChoiceCorrect?"correct":"wrong"} size={32}/>}
              {!revealed&&isSelected&&<GameIcon name="brush" size={30}/>}
            </button>
          );
        })}
      </div>

      {/* Confirm button */}
      {statsId && !revealed && <StatisticsConsent/>}
      {!revealed && (
        <button
          onClick={handleReveal}
          disabled={selected === null}
          className={`confirm-btn ${selected !== null ? "confirm-btn-active" : "confirm-btn-disabled"}`}
        >
          {selected !== null ? (
            <>
              <GameIcon name="scroll" size={32}/>
              <span>정답 확인</span>
            </>
          ) : (
            <><GameIcon name="noti" size={34}/><span>보기를 선택하세요</span></>
          )}
        </button>
      )}

      {/* Feedback + Explanation */}
      {revealed && (
        <div ref={feedbackRef} className="mt-4 space-y-4">
          <Verdict right={isCorrect} choice={selected??0} answer={question.correctAnswer} acceptedAnswers={question.acceptedAnswers} animate={graded} run={graded?run:null} points={question.statsKey?.startsWith("cbt:") ? undefined : question.points}/>
          {(question.explanation || question.choiceReasons?.length) && (
            <section className={game.explanation} aria-label="정답 해설">
              <header className={game.explanationHeader}>
                <GameIcon name="book" size={30}/>
                <h2>{question.choiceReasons?.length ? "선지별 해설" : "정답 해설"}</h2>
                {question.answerSource && <a href={question.answerSource} target="_blank" rel="noopener noreferrer">최종정답 출처 ↗</a>}
              </header>
              {question.choiceReasons?.length ? <ol className={game.reasonList}>
                {question.choiceReasons.map((reason,i) => {
                  const answer = (question.acceptedAnswers ?? [question.correctAnswer]).includes(i+1);
                  const mine = i+1 === selected;
                  return <li key={i} className={game.reason} data-answer={answer} data-mine={mine}>
                    <div className={game.reasonHeading}><span>{i+1}</span><strong>{answer ? "정답" : mine ? "오답" : "해설"}</strong>{mine && <small>내 선택</small>}</div>
                    <p>{reason}</p>
                  </li>;
                })}
              </ol> : <p className={game.explanationText}>{question.explanation}</p>}
            </section>
          )}
          {nextAction && <Link className={game.nextAction} href={nextAction.href}>{nextAction.label} <span>›</span></Link>}
          {statsId && <AnswerStats key={statsId} id={statsId} selected={selected} correct={question.correctAnswer} acceptedAnswers={question.acceptedAnswers}/>}

          {embedded && <button type="button" className="rounded-xl border border-teal-200 px-4 py-2 text-sm font-bold text-teal-800"
            onClick={() => {
              playRetrySound();setGraded(false);
              writeAttempt(question.id, {choice:0, submitted:false});
              setSelected(null);
              setRevealed(false);
              feedbackRef.current?.parentElement?.scrollIntoView({block: "start"});
            }}><GameIcon name="retry"/> 다시 풀기</button>}

          {/* Related notes — hidden when parent provides a drawer/panel for the same data */}
          {!hideRelatedNotes && relatedNotes && relatedNotes.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 px-1">
                <div className="w-6 h-6 rounded-lg bg-[var(--gc-amber-soft)] text-[var(--gc-amber)] flex items-center justify-center shrink-0">
                  <GameIcon name="scroll"/>
                </div>
                <span className="text-sm font-bold text-[var(--gc-ink)]">관련 학습</span>
              </div>
              {relatedNotes.map((note) => (
                <Link
                  key={note.id}
                  href={note.href ?? (note.id === IMJIN_NOTE && evidence ? evidence : `/notes/${note.id}`)}
                  onNavigate={note.id === IMJIN_NOTE && evidence ? rememberPosition : undefined}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-[var(--gc-hairline)] bg-[var(--gc-amber-soft)] hover:border-[var(--gc-amber)] transition-all group"
                >
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-semibold text-[var(--gc-ink)] break-words">{note.title}</span>
                    <span className="text-[11px] text-[var(--gc-subtle)] block">{note.eraLabel}</span>
                  </div>
                  <svg className="w-4 h-4 text-[var(--gc-amber)] shrink-0 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          )}

          {/* Ad: after explanation, before youtube */}
          <AdSlot size="rectangle" slot={process.env.NEXT_PUBLIC_AD_SLOT_QUESTION} className="my-2" />
          <PdfPromo className="my-2" />

          {!hideYouTubeInCard && youtube && (
            <div className="rounded-2xl overflow-hidden border border-slate-200/60 bg-white shadow-md">
              <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100/50">
                <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
                  <path d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="white"/>
                </svg>
                <span className="text-sm font-bold text-slate-700">영상 해설</span>
                <span className="text-xs text-slate-400 ml-auto">{youtube.channelName}</span>
              </div>
              <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                <YouTubeEmbed
                  className="absolute inset-0 w-full h-full"
                  videoId={youtube.videoId}
                  startSeconds={youtube.startSeconds}
                  title="영상 해설"
                  context={{
                    surface: "question",
                    question_id: question.id,
                    exam_id: question.examId,
                    question_number: question.questionNumber,
                    channel: youtube.channelName,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
