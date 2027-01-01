"use client";

import { useEffect, useState } from "react";
import { eventById } from "@/lib/atlas-navigation";
import { eventDate } from "@/lib/history-events";
import { lessonLinks, type Card, type Lesson } from "@/lib/lesson-links";
import styles from "../kings/kings.module.css";
import css from "./lesson.module.css";
import Landscape from "./Landscape";

type Memory = Record<string,"review"|"known">;
interface Props {
  id:string;
  data:Lesson;
  selected?:Card;
  focus:(card?:Card)=>void;
  practice:(card:Card)=>void;
  map:(event:string)=>void;
  summary:(card:Card)=>void;
}

export default function RecallBoard({id,data,selected,focus,practice,map,summary}:Props) {
  const storage = "gcnote."+id+".recall.v1";
  const [hidden,setHidden]=useState(false);
  const [review,setReview]=useState(false);
  const [revealed,setRevealed]=useState<string[]>([]);
  const [memory,setMemory]=useState<Memory>({});
  const [saved,setSaved]=useState(true);
  const cards=data.topics.flatMap(t=>t.cards);
  const marked=cards.filter(c=>memory[c.answer]==="review");
  const known=cards.filter(c=>memory[c.answer]==="known").length;
  const count=(c:Card)=>lessonLinks(data.links,{card:c.answer}).length;
  useEffect(()=>{
    try {
      const value=JSON.parse(localStorage.getItem(storage)??"{}");
      if (value && typeof value==="object") setMemory(value);
    } catch { setSaved(false); }
  },[storage]);
  function remember(name:string, status:Memory[string]) {
    const next={...memory,[name]:status};
    if(memory[name]===status) delete next[name];
    setMemory(next);
    try { localStorage.setItem(storage,JSON.stringify(next)); } catch {setSaved(false);}
  }
  function reset(mask:boolean,only=false) {
    setHidden(mask);
    setReview(only);
    setRevealed([]);
    if(selected) focus();
  }
  function row(card:Card) {
    const name=card.answer;
    const expanded=hidden ? revealed.includes(name) : selected?.answer===name;
    const event=eventById(card.event);
    const matches=lessonLinks(data.links,{card:name});
    const drills=matches.length;
    const related=matches.filter(link=>link.evidence==="context").length;
    const contextOnly=drills>0 && related===drills;
    const drillLabel=[drills>related && "기출 "+(drills-related),related>0 && "연관 "+related].filter(Boolean).join(" · ");
    function toggle() {
      if(!hidden) return focus(expanded ? undefined : card);
      setRevealed(expanded ? revealed.filter(r=>r!==name) : [...revealed,name]);
    }
    return <div key={name} className={styles.entry}>
      <button className={styles.king} aria-expanded={expanded} onClick={toggle}>
        <span className={styles.nameLine}>
          {hidden && !expanded ? <span className={styles.blank}>정답 확인</span> :
            <strong>{name}{memory[name] && <i aria-label={memory[name]==="known"?"외웠어요":"다시 보기"}>{memory[name]==="known"?"✓":"↻"}</i>}</strong>}
          {!hidden && drills>0 && <small>{drillLabel}</small>}
        </span>
        <span className={styles.clues}>{card.clue}</span>
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 3 5 5-5 5"/></svg>
      </button>
      {expanded && <div className={styles.explain}>
        {event && <div className={css.incident}><time>{eventDate(event)}</time> {event.title.split(" (")[0]}</div>}
        {event?.summary && <p>{event.summary}</p>}
        <div className={styles.mark}>
          <button aria-pressed={memory[name]==="review"} onClick={()=>remember(name,"review")}>다시 보기</button>
          <button aria-pressed={memory[name]==="known"} onClick={()=>remember(name,"known")}>외웠어요 ✓</button>
        </div>
        {hidden && <div className={styles.pairActions}>
          <button onClick={()=>summary(card)}>요약</button>
          {card.event && <button onClick={()=>map(card.event!)}>지도 보기</button>}
          {drills>0 && <button onClick={()=>practice(card)}>{drillLabel} →</button>}
        </div>}
        {contextOnly && <small className={css.unlinked}>해설이나 비교 주제로 이어지는 문제예요.</small>}
        {!drills && <small className={css.unlinked}>수록된 지문과 선지에서 연결할 문제를 아직 찾지 못했어요.</small>}
      </div>}
    </div>;
  }

  return <>
    <div className={styles.sectionTitle}>
      <h2>{review?"다시 볼 개념":"핵심 개념 "+cards.length+"개"}{(hidden || known>0) && <small>암기 {known} / {cards.length}</small>}</h2>
      <div className={styles.actions}>
        {(!!marked.length || review) && <button aria-pressed={review} onClick={()=>reset(!review,!review)}>{review?"전체 보기":"복습 "+marked.length}</button>}
        <button className={styles.mask} aria-pressed={hidden} onClick={()=>reset(!hidden,review)}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>{hidden && <path d="M3 3 21 21" strokeWidth="2.5"/>}
          </svg>{hidden?"정답 보기":"정답 가리기"}
        </button>
      </div>
    </div>
    <div className={styles.board+" "+css.topics} data-size={data.topics.length}>
      {data.topics.map(({title,cards},i)=>{
        const entries=review?cards.filter(c=>marked.includes(c)):cards;
        if(!entries.length) return null;
        return <section data-study-card key={title} className={styles.realm} data-tone={i}>
          <div className={styles.art}><Landscape variant={i}/><h3>{title}</h3></div>
          {entries.map(row)}
        </section>;
      })}
    </div>
    {review && !marked.length && <div className={styles.empty}>복습을 마쳤어요. <button className={styles.textLink} onClick={()=>reset(false)}>전체 보기 →</button></div>}
    <div className={styles.boardHelp}>
      <span>{hidden?"단서를 읽고 정답을 떠올린 뒤 확인하세요.":"개념을 선택하면 위 탭에서 같은 주제로 이어집니다."}</span>
      {hidden && !!revealed.length && <button onClick={()=>setRevealed([])}>다시 가리기</button>}
      {!saved && <span>이 브라우저에서는 복습 표시를 저장할 수 없어요.</span>}
    </div>
    {!review && !hidden && <Compare topics={data.topics} practice={practice} count={count}/>}
  </>;
}

function Compare({topics,practice,count}:{topics:Lesson["topics"];practice:Props["practice"];count:(c:Card)=>number}) {
  const [index,setIndex]=useState(0);
  const [pick,setPick]=useState<Card>();
  const [turn,setTurn]=useState(0);
  const {cards}=topics[index];
  // Stagger the first prompt by group so the first button is not always right.
  const answer=cards[(turn+Math.ceil(cards.length/2)+index)%cards.length];
  function next() {
    setPick(undefined);
    if(turn+1<cards.length) setTurn(turn+1);
    else {setIndex((index+1)%topics.length);setTurn(0);}
  }
  return <section data-study-card className={styles.compare}>
    <div className={styles.compareHead}><h2>헷갈리는 개념 비교</h2><div className={styles.filters}>
      {topics.map((topic,i)=><button key={topic.title} aria-pressed={i===index}
        onClick={()=>{setIndex(i);setTurn(0);setPick(undefined);}}>{topic.title}</button>)}
    </div></div>
    <div className={styles.comparePanel}>
      <div className={css.prompt}>이 단서에 맞는 답은? <span>{turn+1} / {cards.length}</span></div>
      <h3>{answer.clue}</h3>
      <div className={css.options}>
        {cards.map(card=><button key={card.answer} aria-pressed={pick===card}
          data-result={pick && (card===answer?"correct":card===pick?"wrong":undefined)} onClick={()=>setPick(card)}>
          {pick && card===answer && "✓ "}{card.answer}
        </button>)}
      </div>
      {pick && <div className={css.feedback} aria-live="polite">
        <strong>{pick===answer?"정답이에요.":"정답은 "+answer.answer+"입니다."}</strong>
        {cards.map(card=><div key={card.answer}><b>{card.answer}</b><span>{card.clue}</span></div>)}
        <div className={styles.pairActions}>
          {!!count(answer) && <button onClick={()=>practice(answer)}>관련 기출 {count(answer)}문항</button>}
          <button onClick={next}>다음 단서 →</button>
        </div>
      </div>}
    </div>
  </section>;
}
