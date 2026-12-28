"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { withEvidence, type DrillQuestion, type LessonLink } from "@/lib/lesson-links";
import { connectionLabels, eventLinks, kingLinks, linksForKing, type Connection } from "@/lib/king-questions";
import { eventById } from "@/lib/atlas-navigation";
import { comparisons, reigns } from "@/lib/king-study";
import { examLabel } from "@/lib/source-types";
import { useReviewState } from "@/components/ReviewStatus";
import { getWrongAnswers } from "@/lib/wrong-answers";
import { getMarkedQuestionIds } from "@/lib/marked-questions";
import PassageViewer from "@/components/PassageViewer";
import AtlasQuestionDialog from "../atlas/AtlasQuestionDialog";
import styles from "./kings.module.css";

export type KingQuestion = DrillQuestion;
export type Scope = { king?:string; event?:string; topic?:string };
type Props = {
  questions:KingQuestion[];
  scope:Scope;
  setScope:(scope:Scope)=>void;
  map:(event:string)=>void;
};
const labels = {...connectionLabels, related:"연관 복습"};
function sourceLabel(link:LessonLink) {
  if (link.evidence==="passage") return link.kind==="compare" ? "비교 지문" : "지문";
  if (link.evidence==="context") return "연관 복습";
  if (link.evidence==="text" || link.evidence==="image") {
    return link.kind==="trap" ? "오답 선지" : "정답 선지";
  }
  return labels[link.kind];
}
const kinds = { all:"전체", ...labels, review:"오답·헷갈림" };
type Filter = keyof typeof kinds;
const hints:Record<Exclude<Filter, "all">, string> = {
  direct:"지문이나 정답에서 이 내용을 확인할 수 있어요.",
  trap:"다른 문제의 오답 선지에 나온 내용을 구분해 보세요.",
  related:"단원에 연결된 그림이나 문제의 주제, 해설을 바탕으로 모았어요.",
  compare:"지역, 시대 순서, 관련 인물을 함께 묻는 문제예요.",
  review:"아직 해결하지 않은 오답과 헷갈림 표시를 한 문제예요.",
};

function reviewIds() {
  const missed = getWrongAnswers().filter(q => !q.resolved).map(q=>q.questionId);
  return new Set([...missed, ...getMarkedQuestionIds()]);
}

function drillUrl(changes: Record<string,string|number|null>, push = false) {
  const url = new URL(window.location.href);
  for (const [key,value] of Object.entries(changes)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key,String(value));
  }
  const inDialog = push || window.history.state?.kingsDrill;
  window.history[push ? "pushState" : "replaceState"](inDialog ? {kingsDrill:true} : null,"",url);
}

// A single question can be a trap for one king and a direct test of another.
// Add the relevant option only to the post-answer explanation.
export function withClue(q:KingQuestion, link:LessonLink) {
  if (link.evidence) return withEvidence(q,link);
  if (!link.choice) return q;
  const title = link.term ?? eventById(link.event)?.title ?? "관련 개념";
  const clue = "함정 선지 " + "①②③④⑤"[link.choice-1] + "　" + title;
  return {...q, explanation:clue+"\n\n"+(q.explanation ?? "")};
}

export default function KingPractice({questions, scope, setScope, map}:Props) {
  const {event, king, topic} = scope;
  const comparison = comparisons.find(c=>c.label===topic);
  const current = eventById(event);
  function subject(only?:Connection) {
    if (comparison) return kingLinks(comparison.rows.map(row=>row[3]),only);
    if (king) return linksForKing(king,only);
    if (current) return eventLinks(current.id,only).links;
    return kingLinks(undefined,only).sort((a,b)=>b.id-a.id);
  }
  return <PracticePanel questions={questions} map={map} reset={()=>setScope({})}
    subject={kind=>kind==="related" ? [] : subject(kind)}
    scopeSelect={
      <select className={styles.select} aria-label="기출 범위" value={king || (comparison ? "topic" : current ? "event" : "all")}
        onChange={e=>setScope(e.target.value==="all" ? {} : {king:e.target.value})}>
        <option value="all">단원 선별 기출 전체</option>
        {comparison && <option value="topic">{comparison.label}</option>}
        {current && !king && !comparison && <option value="event">{current.title}</option>}
        {Object.keys(reigns).filter(name=>linksForKing(name).length).map(name=><option key={name}>{name}</option>)}
      </select>
    }/>;
}

type PanelProps = {
  questions:DrillQuestion[];
  map:(event:string)=>void;
  reset:()=>void;
  scopeSelect:ReactNode;
  subject:(kind?:LessonLink["kind"])=>LessonLink[];
  auto?:boolean;
};

export function PracticePanel({questions, map, reset, scopeSelect, subject, auto}:PanelProps) {
  const params = useSearchParams();
  const raw = params.get("filter");
  const filter:Filter = raw && Object.hasOwn(kinds, raw) && (auto || raw!=="related") ? raw as Filter : "all";
  const quiz = Number(params.get("quiz"));
  const {version} = useReviewState();
  const [review,setReview] = useState<Set<number>>(new Set());
  const lastQuestion = useRef<number>(0);
  const list = useRef<HTMLDivElement>(null);
  const byId = new Map(questions.map(q=>[q.id,q]));
  const matching = (f:Filter) => subject(f==="all" || f==="review" ? undefined : f)
    .filter(link=>byId.has(link.id) && (f!=="review" || review.has(link.id)));
  const visibleFilters=(Object.keys(kinds) as Filter[]).filter(f=>
    (auto || f!=="related") && (f==="all" || f===filter || matching(f).length>0));
  const filtered = matching(filter);
  const selected = filtered.find(link=>link.id===Number(params.get("atlasSource"))) ?? filtered[0];
  const active = selected && byId.get(selected.id);
  const dialogLink = filtered.find(link=>link.id===quiz);
  const group = filtered.map(link=>withClue(byId.get(link.id)!,link));
  const dialogQuestion = group.find(q=>q.id===quiz);

  useEffect(()=>{
    // Keep a review set stable until the dialog closes.
    if (quiz) {
      if (!lastQuestion.current) setReview(reviewIds());
      lastQuestion.current = quiz;
      return;
    }
    setReview(reviewIds());
    if (lastQuestion.current && lastQuestion.current !== Number(params.get("atlasSource"))) {
      drillUrl({atlasSource:lastQuestion.current});
    }
    lastQuestion.current = 0;
  },[quiz,version]);
  useEffect(()=>{
    const el = list.current;
    const button = el?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (el && button && (button.offsetTop < el.scrollTop || button.offsetTop + button.offsetHeight > el.scrollTop + el.clientHeight)) {
      el.scrollTop = button.offsetTop;
    }
  },[selected?.id, filter]);

  return <div>
    <div className={styles.practiceTitle}>
      {scopeSelect}
      {visibleFilters.length>1 && <div className={styles.filters}>{visibleFilters.map(f=>
        <button key={f} aria-pressed={filter===f} title={f==="all" ? "여러 유형에 걸친 문항은 한 번만 셉니다." : hints[f]} onClick={()=>drillUrl({filter:f,atlasSource:null})}>{kinds[f]} <span>{matching(f).length}</span></button>
      )}</div>}
    </div>
    {auto && filtered.length>0 && filtered.every(l=>l.evidence==="context")
      ? <p className={styles.footnote}>해설에서 이 개념과의 연결을 확인하세요.</p>
      : filter!=="all" && <p className={styles.footnote}>{hints[filter]}</p>}
    {active && selected ? <div className={styles.practiceGrid}>
      <div className={styles.questionList} ref={list}>
        {filtered.map(link=><button key={link.id} aria-pressed={link.id===selected.id}
          onClick={()=>drillUrl({atlasSource:link.id})}>
          <b>{examLabel(link.id)}</b><small data-kind={link.kind}>{sourceLabel(link)}</small>
          {review.has(link.id) && <span>복습</span>}
        </button>)}
      </div>
      <div className={styles.preview}>
        <span className={styles.eyebrow}>{active.archiveSource && "고급 기출 · "}{examLabel(active.id)}　·　{sourceLabel(selected)}　·　{active.points}점</span>
        <h3>{active.content}</h3>
        <PassageViewer compact key={active.id} label={examLabel(active.id)+" 기출 원문"} src={active.imageUrl} passage={active.passage} fullQuestion={active.fullQuestionImage}/>
        <div className={styles.pairActions}>
          {selected.event && <button onClick={()=>map(selected.event!)}>관련 사건 지도</button>}
          <button onClick={()=>drillUrl({quiz:active.id},true)}>문제 풀기 →</button>
        </div>
      </div>
    </div> : <div className={styles.empty}>
      <p>{filter==="review" ? "이 범위에 남은 오답이나 헷갈림 표시가 없어요." : "이 범위에 연결한 "+(filter==="all" ? "기출" : kinds[filter])+" 문항이 아직 없어요."}</p>
      <button className={styles.textLink} onClick={reset}>{auto?"단원 기출 전체 보기":"단원 선별 기출 전체 보기"} →</button>
    </div>}
    {dialogQuestion && dialogLink && <AtlasQuestionDialog questions={group} question={dialogQuestion}
      heading={sourceLabel(dialogLink)}
      onSelect={id=>drillUrl({quiz:id})}
      onClose={()=>window.history.state?.kingsDrill ? window.history.back() : drillUrl({quiz:null})}/>}
  </div>;
}
