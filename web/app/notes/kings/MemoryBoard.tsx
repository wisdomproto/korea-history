"use client";

import { useEffect, useState } from "react";
import { comparisons, countries, kings, reigns, type King } from "@/lib/king-study";
import { linksForKing } from "@/lib/king-questions";
import KingdomArt from "./KingdomArt";
import styles from "./kings.module.css";
import type { Scope } from "./KingPractice";

const memoryKey = "gcnote.s1-04.recall.v1";
type Memory = Record<string, "review"|"known">;
const names = new Set([...kings.map(k=>k.name), ...comparisons.flatMap(c=>c.rows.map(row=>row[0]))]);

interface Props {
  selected?: string;
  selectedEvent?: string;
  focus: (king?:string) => void;
  map: (event:string) => void;
  practice: (scope:Scope) => void;
}

function Eye({masked}: {masked:boolean}) {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
    {masked && <path d="M3 3 21 21" strokeWidth="2.5"/>}
  </svg>;
}

export default function MemoryBoard({selected, selectedEvent, focus, map, practice}:Props) {
  const [hidden, setHidden] = useState(false);
  const [shown, setShown] = useState<string[]>([]);
  const [review, setReview] = useState(false);
  const [memory, setMemory] = useState<Memory>({});
  const [topic, setTopic] = useState(0);
  const [saved, setSaved] = useState(true);
  const comparison = comparisons[topic];
  const marked = [...names].filter(name=>memory[name]==="review");
  const known = kings.filter(k=>memory[k.name]==="known").length;

  useEffect(()=>{
    try {
      const data = JSON.parse(localStorage.getItem(memoryKey) ?? "{}");
      if (data && typeof data === "object") setMemory(data);
    } catch { setSaved(false); }
  },[]);
  function remember(name:string, value:Memory[string]) {
    const next = {...memory,[name]:value};
    setMemory(next);
    try { localStorage.setItem(memoryKey,JSON.stringify(next)); }
    catch { setSaved(false); }
  }
  function reset(mode:boolean, reviewing:boolean) {
    setHidden(mode);
    setShown([]);
    setReview(reviewing);
    if (selected) focus();
  }
  function mark(name:string) {
    return <div className={styles.mark}>
      <button aria-pressed={memory[name]==="review"} onClick={()=>remember(name,"review")}>다시 보기</button>
      <button aria-pressed={memory[name]==="known"} onClick={()=>remember(name,"known")}>외웠어요 ✓</button>
    </div>;
  }
  function label(key:string, name:string) {
    return hidden && !shown.includes(key)
      ? <span className={styles.blank}>정답 확인</span>
      : <strong>{name}{memory[name] && <i aria-label={memory[name]==="review" ? "다시 보기" : "외웠어요"}>{memory[name]==="review" ? "↻" : "✓"}</i>}</strong>;
  }
  function reveal(key:string) {
    setShown(items=>items.includes(key) ? items.filter(item=>item!==key) : [...items,key]);
  }
  function row(king:King) {
    const name = king.name;
    const expanded = hidden ? shown.includes(name) : selected===name;
    const count = linksForKing(name).filter(link=>link.kind==="direct").length;
    const anchor = selectedEvent && reigns[name].includes(selectedEvent) ? selectedEvent : reigns[name][0];
    return <div key={name} className={styles.entry}>
      <button className={styles.king} aria-expanded={expanded}
        onClick={()=>hidden ? reveal(name) : focus(expanded ? undefined : name)}>
        <span className={styles.nameLine}>{label(name,name)}<time>{king.reign}</time>
          {!hidden && <small>{count}문항</small>}
        </span>
        <span className={styles.clues}>{king.clues}</span>
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 3 5 5-5 5"/></svg>
      </button>
      {expanded && <div className={styles.explain}>
        <p>{king.tip}</p>
        {mark(name)}
        {hidden && <div className={styles.pairActions}>
          <button onClick={()=>map(anchor)}>지도 보기</button>
          <button onClick={()=>practice({king:name})}>기출 풀기 →</button>
        </div>}
      </div>}
    </div>;
  }
  const reviewRows = marked.filter(name=>!kings.some(k=>k.name===name)).map(name =>
    comparisons.flatMap(c=>c.rows).find(row=>row[0]===name)!);

  return <>
    <div className={styles.sectionTitle}>
      <h2>{review ? "다시 볼 왕" : "핵심 왕 9명"}{(hidden || known>0) && <small>암기 {known} / 9</small>}</h2>
      <div className={styles.actions}>
        {(!!marked.length || review) && <button aria-pressed={review} onClick={()=>reset(!review,!review)}>{review ? "전체 보기" : "복습 "+marked.length}</button>}
        <button className={styles.mask} aria-pressed={hidden} onClick={()=>reset(!hidden,review)}>
          <Eye masked={hidden}/>{hidden ? "왕 이름 보기" : "왕 이름 가리기"}
        </button>
      </div>
    </div>
    <div className={styles.board}>
      {countries.map(country=>{
        const group = kings.filter(k=>k.country===country && (!review || marked.includes(k.name)));
        if (!group.length) return null;
        return <section className={styles.realm} data-country={country} key={country}>
          <div className={styles.art}>
            <KingdomArt country={country}/>
            <h3>{country}</h3>
          </div>
          {group.map(row)}
        </section>;
      })}
    </div>
    {review && !marked.length && <div className={styles.empty}>다시 볼 왕을 모두 확인했어요. <button className={styles.textLink} onClick={()=>reset(false,false)}>전체 보기 →</button></div>}
    <div className={styles.boardHelp}>
      <span>{hidden ? "업적을 읽고 왕을 떠올린 뒤 정답을 확인하세요." : "왕을 선택하면 위 탭에서 같은 왕의 업적으로 이어집니다."}</span>
      {!hidden && <span>문항 수는 선별 기출에서 직접 출제된 문제 기준입니다.</span>}
      {hidden && !!shown.length && <button onClick={()=>setShown([])}>모두 다시 가리기</button>}
      {!saved && <span>이 브라우저에서는 복습 표시를 저장할 수 없어요.</span>}
    </div>
    {(!review || !!reviewRows.length) && <section className={styles.compare}>
      {!review && <div className={styles.compareHead}>
        <h2>헷갈리는 왕 비교</h2>
        <div className={styles.filters}>
          {comparisons.map((c,i)=><button key={c.label} aria-pressed={i===topic} onClick={()=>setTopic(i)}>{c.label}</button>)}
        </div>
      </div>}
      <div className={styles.comparePanel}>
        {!review && <h3>{comparison.prompt}</h3>}
        {(review ? reviewRows : comparison.rows).map(([name,clue,detail,event])=>{
          const key = (review ? "review" : comparison.label) + name;
          return <div className={styles.compareRow} key={key}>
            {hidden ? <button aria-expanded={shown.includes(key)} onClick={()=>reveal(key)}>{label(key,name)}</button> : label(key,name)}
            <b>{clue}</b>
            <span>{detail}</span>
            <button className={styles.textLink} onClick={()=>map(event)}>지도 보기 →</button>
            {hidden && shown.includes(key) && mark(name)}
          </div>;
        })}
        {!review && <div className={styles.compareFoot}>
          <button onClick={()=>practice({topic:comparison.label})}>{comparison.label} 기출 풀기 →</button>
        </div>}
      </div>
    </section>}
  </>;
}
