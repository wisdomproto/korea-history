"use client";

import {memo,useEffect,useState,useRef} from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {HomeIcon,NotebookBuddy} from "./HomeIcons";
import type {Course} from "@/lib/national-course";
import s from "./national-notebook.module.css";

const Practice=dynamic(()=>import("./QuestionWithTracking"),{loading:()=> <p>문제를 불러오는 중…</p>});
const views=[
  ["core","핵심 암기","book"],["summary","전체 요약","note"],
  ["blank","빈칸 도전","pencil"],["quiz","기출 훈련","quiz"]
] as const;
type View=typeof views[number][0];
type Unit=Course["units"][number];
type Exercise=Unit["questions"][number];
function papersFor(u:Unit){
  return [...u.questions.map(p=>({id:p.id,year:p.exam.examDate.slice(0,4),number:p.question.questionNumber,printed:p.question.questionNumber,topic:p.topic,secondary:false})),...u.archive];
}
function OlderPractice({id,num}:{id:string;num:number}){
  const [loaded,setLoaded]=useState<Pick<Exercise,"question"|"exam">|null>(null);
  const [error,failed]=useState(false);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/national-practice/"+id+"/"+num,{signal:controller.signal}).then(async res=>{
      if(!res.ok) throw Error("Question unavailable");
      const data=await res.json();
      if(!controller.signal.aborted)setLoaded(data);
    }).catch(()=>{if(!controller.signal.aborted)failed(true)});
    return ()=>controller.abort();
  },[id,num,attempt]);
  if(error)return <div className={s.panel}>문제를 불러오지 못했어요. <button onClick={()=>{failed(false);retry(attempt+1)}}>다시 시도</button></div>;
  if(!loaded)return <p role="status">기출문제를 불러오는 중…</p>;
  return <><small>과거 기출 · 출제 당시 기준입니다. {loaded.question.explanation?"기존 참고 해설이 제공됩니다.":"해설이 없어 정답만 제공됩니다."}</small>
    <Practice embedded {...loaded} hideRelatedNotes hideYouTubeInCard/></>;
}
type Results=Record<string,boolean>;
const Summary=memo(function Summary({html}:{html:string}){
  return <div className={s.body} dangerouslySetInnerHTML={{__html:html}}/>;
});
const number=(i:number)=>String(i+1).padStart(2,"0");
const cards=(unit:Unit)=>unit.pairs.flatMap(([a,first,b,second],i)=>[
  {key:unit.topicId+"-"+i+"a",answer:a,prompt:first,other:b,why:second},
  {key:unit.topicId+"-"+i+"b",answer:b,prompt:second,other:a,why:first}
]);
function mix<T>(items:T[]){
  const batch=items.slice();
  for(let i=batch.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [batch[i],batch[j]]=[batch[j],batch[i]];
  }
  return batch;
}

function Challenge({unit,results,save,advance,last}:{
  unit:Unit;results:Results;save:(r:Results)=>void;advance:()=>void;last:boolean;
}){
  const all=cards(unit);
  const [self,setSelf]=useState(false);
  const [revealed,show]=useState(false);
  const [attempt,answer]=useState<boolean|null>(null);
  const [queue,setQueue]=useState(()=>mix(all));
  const [index,setIndex]=useState(()=>queue.findIndex(c=>results[c.key]!==true));
  const [done,setDone]=useState(()=>new Set(queue.filter(c=>results[c.key]===true).map(c=>c.key)));
  const [swap,flip]=useState(false);
  useEffect(()=>flip(Math.random()<.5),[index]);
  const card=queue[index];
  const correct=all.filter(c=>results[c.key]===true).length;
  const wrong=all.filter(c=>results[c.key]===false);
  function mark(ok:boolean){
    answer(ok);
    setDone(prev=>new Set(prev).add(card.key));
    save({...results,[card.key]:ok});
  }
  function select(i:number){
    show(false);answer(null);setIndex(i);
  }
  const next=queue.findIndex((c,i)=>i>index&&!done.has(c.key));
  const pending=next<0?queue.findIndex(c=>!done.has(c.key)):next;
  function start(retry:boolean){
    if(!retry){
      const clean={...results};
      all.forEach(c=>delete clean[c.key]);
      save(clean);
    }
    setQueue(mix(retry?wrong:all));setDone(new Set());select(0);flip(Math.random()<.5);
  }
  const solved=attempt!==null;
  return <div className={s.panel}>
    <div className={s.row}>
      <div className={s.mode}>{["2지선다","직접 떠올리기"].map((label,i)=>
        <button key={label} aria-pressed={self===!!i} onClick={()=>{setSelf(!!i);show(false)}}>{label}</button>)}</div>
      <strong>정답 {correct} / {all.length}</strong>
    </div>
    <progress aria-label="단원 빈칸 정답 수" value={correct} max={all.length}/>
    <nav className={s.numbers} aria-label="빈칸 선택">
      {queue.map((c,i)=><button key={c.key} aria-current={i===index?"step":undefined}
        aria-label={`${i+1}번 ${results[c.key]===true?"정답":results[c.key]===false?"오답":"미풀이"}`}
        data-state={results[c.key]} onClick={()=>select(i)}>{i+1}{results[c.key]===true?" ✓":results[c.key]===false?" ×":""}</button>)}
    </nav>
    {card ? <div className={s.challenge} key={card.key}>
      <small>빈칸 {index+1} / {queue.length}</small>
      <h3>{card.prompt.includes("___") ? card.prompt.split("___").map((t,i)=><span key={i}>{i===1&&<mark>{solved||revealed?card.answer:"?"}</mark>}{t}</span>) : <>{card.prompt}<br/><mark>{solved||revealed?card.answer:"?"}</mark></>}</h3>
      {!self ? <div className={s.duo}>{(swap?[card.other,card.answer]:[card.answer,card.other]).map((opt,i)=>
        <button key={opt} disabled={solved} data-verdict={solved?(opt===card.answer?"yes":!attempt?"no":""):undefined}
          onClick={()=>mark(opt===card.answer)}>{solved&&opt===card.answer?"✓":i+1}　{opt}</button>)}</div>
      : !solved && (revealed?<div className={s.duo}><button onClick={()=>mark(false)}>다시 외울래요</button><button onClick={()=>mark(true)}>맞혔어요</button></div>
      : <button className={s.primary} onClick={()=>show(true)}>정답 확인</button>)}
      {solved && <div aria-live="polite" className={s.feedback}>
        <strong>{attempt?"정답이에요!":"다시 짚어볼게요."}　{card.answer}</strong>
        <p>{card.other} → {card.why.replace("___",card.other)}</p>
        <button className={s.primary} onClick={()=>select(pending)}>{pending<0?"결과 보기":"다음 빈칸 →"}</button>
      </div>}
    </div> : <div className={s.challenge}>
      <NotebookBuddy theme="civil" mood={wrong.length?"retry":"win"}/>
      <h3>{wrong.length?wrong.length+"개만 다시 보면 돼요":"이 단원의 빈칸을 모두 맞혔어요!"}</h3>
      <div className={s.row}><button onClick={()=>start(false)}>처음부터 다시</button>
      {wrong.length ? <button className={s.primary} onClick={()=>start(true)}>틀린 빈칸만 재도전</button> :
      !last && <button className={s.primary} onClick={advance}>다음 단원 도전 →</button>}</div>
    </div>}
  </div>;
}

export default function NationalNotebook({course,base}:{course:Course;base:string}) {
  const {units,slug,subject}=course;
  const [idx,setIdx]=useState(0);
  const [view,setView]=useState<View>("core");
  const [q,setQ]=useState(0);
  const [query,filter]=useState("");
  const [results,setResults]=useState<Results>({});
  const [ready,init]=useState(false);
  const storage="gcnote:general:v1:"+slug;
  const current=useRef<HTMLButtonElement>(null);
  const area=useRef<HTMLDivElement>(null);
  const unit=units[idx];
  const [year,setYear]=useState("");
  const [limit,more]=useState(8);
  const papers=papersFor(unit);
  const paper=papers[q];
  const years=Array.from(new Set(papers.map(p=>p.year)));
  const available=papers.map((p,i)=>({...p,i})).filter(p=>!year||p.year===year);
  const pos=available.findIndex(p=>p.i===q);
  const featured=unit.questions.findIndex(p=>p.hint);
  const example=unit.questions[featured];
  const allCards=units.flatMap(cards);
  const total=course.count;
  useEffect(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem(storage)||"{}");
      if(saved && typeof saved==="object") setResults(saved);
    }catch{}
    init(true);
    function load(){
      const i=Math.max(0,units.findIndex(u=>"#topic-"+u.topicId===location.hash));
      const params=new URLSearchParams(location.search);
      const v=views.find(([id])=>id===params.get("view"));
      const num=Number(params.get("q"));
      const list=papersFor(units[i]);
      const selected=Number.isInteger(num)&&list[num]?num:0;
      setYear(params.get("year")===list[selected]?.year?list[selected].year:"");
      more(8);setIdx(i);setView(v?.[0]??"core");setQ(selected);
    }
    load();
    window.addEventListener("popstate",load);
    window.addEventListener("hashchange",load);
    return ()=>{window.removeEventListener("popstate",load);window.removeEventListener("hashchange",load)};
  },[units,storage]);
  useEffect(()=>{
    const el=current.current;
    if(el?.parentElement) el.parentElement.scrollTop=el.offsetTop-el.parentElement.clientHeight/2;
  },[idx,query]);
  function save(r:Results){
    setResults(r);
    try {localStorage.setItem(storage,JSON.stringify(r))} catch {}
  }
  function go(i:number,v:View=view,n=i===idx?q:0,selectedYear=year){
    const chosen=i===idx && selectedYear===papers[n]?.year?selectedYear:"";
    if(chosen!==year||i!==idx){setYear(chosen);more(8)}
    setIdx(i);setView(v);setQ(n);
    const url=new URL(location.href);
    url.hash="topic-"+units[i].topicId;
    url.searchParams.set("view",v);
    if(chosen)url.searchParams.set("year",chosen);else url.searchParams.delete("year");
    if(n) url.searchParams.set("q",String(n)); else url.searchParams.delete("q");
    window.history[i===idx?"replaceState":"pushState"](null,"",url);
    if(area.current && area.current.getBoundingClientRect().top<68) area.current.scrollIntoView({block:"start"});
  }
  const visible=units.map((u,i)=>({...u,i})).filter(u=>
    [u.title,...u.pairs.flat(),...papersFor(u).map(p=>p.topic)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const yearFilter=<select aria-label="기출 연도" value={year} onChange={e=>{
    const value=e.target.value;
    go(idx,view,Math.max(0,papers.findIndex(p=>p.year===value)),value);
  }}><option value="">전체 연도</option>{years.map(y=><option key={y} value={y}>{y}년 ({papers.filter(p=>p.year===y).length})</option>)}</select>;
  return <div className={s.course}>
    <div className={s.intro}>
      <div><Link href="/civil-notes">공무원 요약노트</Link>　/　<Link href={base}>9급 국가직 일반행정</Link>
      <h1>{subject} 요약노트</h1>
      <div className={s.subjects}>{["국어","영어","행정법","행정학"].map((name,i)=>
        <Link key={name} prefetch={false} aria-current={name===slug?"page":undefined} href={base+"/"+name+"/notes"}>{["국어","영어","행정법총론","행정학개론"][i]}</Link>)}</div></div>
      <div className={s.stats}><NotebookBuddy theme="civil"/><div>빈칸 정복 <b>{allCards.filter(c=>results[c.key]===true).length} / {allCards.length}</b><br/>{course.firstYear}~2026 기출 <b>{total}문항</b></div></div>
    </div>
    <div className={s.layout} ref={area}>
      <aside className={s.toc}>
        <strong>단원 목차 <small>{units.length}</small></strong>
        <input type="search" value={query} onChange={e=>filter(e.target.value)} aria-label="단원과 개념 검색" placeholder="단원·개념 검색"/>
        <nav aria-label="단원 목록">{visible.map(u=><button key={u.topicId} ref={u.i===idx?current:null} aria-current={u.i===idx?"step":undefined} onClick={()=>go(u.i)}>
          <small>{number(u.i)}</small><span>{u.title}</span><small>{view==="blank"?cards(u).filter(c=>results[c.key]===true).length+"/"+cards(u).length:papersFor(u).length||""}</small>
        </button>)}{!visible.length&&<p>검색 결과가 없어요.</p>}</nav>
        <small>{view==="blank"?"빈칸 정답 수 / 전체":"숫자는 연결 기출 수"}</small>
      </aside>
      <div className={s.study}>
        <header className={s.head}>
          <div className={s.chapter}>
            <button aria-label="이전 단원" disabled={!idx} onClick={()=>go(idx-1)}>‹</button>
            <select value={idx} aria-label={subject+" 단원 선택"} onChange={e=>go(Number(e.target.value))}>{units.map((u,i)=>
              <option value={i} key={u.topicId}>{number(i)}. {u.title}</option>)}</select>
            <small>{idx+1} / {units.length}</small>
            <button aria-label="다음 단원" disabled={idx===units.length-1} onClick={()=>go(idx+1)}>›</button>
          </div>
          <nav aria-label="학습 모드">{views.map(([id,label,icon])=>
            <button key={id} aria-pressed={view===id} onClick={()=>go(idx,id)}><HomeIcon name={icon}/>{label}</button>)}</nav>
        </header>
        {view==="core"&&<>
          <section className={s.panel}>
            <div className={s.row}><h2>헷갈리는 개념 비교</h2><small>빈칸 {cards(unit).length}개</small></div>
            {unit.pairs.map(([a,x,b,y],i)=><div key={i} className={s.compare}>
              <div><b>{a}</b><p>{x.replace("___",a)}</p></div>
              <div><b>{b}</b><p>{y.replace("___",b)}</p></div>
            </div>)}
            {example&&<div className={s.hint}>
              <button onClick={()=>go(idx,"quiz",featured)}>{example.exam.examDate.slice(0,4)}년 국가직 {example.question.questionNumber}번 · {example.topic} 풀기 →</button>
              <p>{example.hint}</p>
            </div>}
            <div className={s.row}><button onClick={()=>go(idx,"summary")}>전체 요약 읽기 →</button><button className={s.primary} onClick={()=>go(idx,"blank")}>빈칸 도전 →</button></div>
          </section>
        </>}
        {view==="blank"&&ready&&<Challenge key={unit.topicId} unit={unit} results={results} save={save} last={idx===units.length-1} advance={()=>go(idx+1)}/>}
        <div hidden={view!=="summary"}>
          {units.map((u,i)=><article key={u.topicId} className={s.panel} hidden={i!==idx}>
            <h2>{u.title}</h2><Summary html={u.html}/>
            <button className={s.primary} onClick={()=>go(idx,"blank")}>빈칸으로 복습하기 →</button>
          </article>)}
        </div>
        {view==="quiz"&&paper ? <div className={s.practice}>
          <div className={s.row}><strong>단원 기출 {available.length}문항</strong>{yearFilter}</div>
          <div className={s.row}>
            <select aria-label="연결 기출 선택" value={q} onChange={e=>go(idx,"quiz",Number(e.target.value))}>{available.map(p=>
              <option key={p.i} value={p.i}>{p.year}년 {p.printed}번 · {p.topic}</option>)}</select>
            <small>{pos+1} / {available.length}</small>
            <button disabled={pos<=0} onClick={()=>go(idx,"quiz",available[pos-1].i)}>이전</button>
            <button disabled={!available[pos+1]} onClick={()=>go(idx,"quiz",available[pos+1].i)}>다음</button>
          </div>
          {paper.topic.startsWith("공통 지문 누락") && <p>원본 데이터에 공통 지문이 빠져 있습니다.</p>}
          {unit.questions[q]?<Practice embedded key={unit.questions[q].question.id} exam={unit.questions[q].exam} question={unit.questions[q].question} hideRelatedNotes hideYouTubeInCard/>:
          <OlderPractice key={paper.id+"-"+paper.number} id={paper.id} num={paper.number}/>}
          <div className={s.row}><Link prefetch={false} href={base+"/"+slug+"/exam/"+paper.id+"/"+paper.number}>회차에서 보기 ↗</Link>
          {available[pos+1] && <button className={s.primary} onClick={()=>go(idx,"quiz",available[pos+1].i)}>다음 기출 →</button>}</div>
        </div> : view!=="blank" && <section className={s.panel}>
          <div className={s.row}><h2>이 단원의 기출 {available.length}문항</h2>{yearFilter}<Link href={base+"/"+slug+"/exam"}>전체 회차 →</Link></div>
          {!papers.length&&<p>이 단원에 직접 연결한 문제가 없어요.</p>}
          {available.slice(0,limit).map(p=><button className={s.question} key={p.i} onClick={()=>go(idx,"quiz",p.i)}>
            <small>{p.year}년</small><b>{p.printed}번</b><span>{p.secondary&&<small>연관 개념 · </small>}{p.topic}</span>풀기 ›</button>)}
          {limit<available.length&&<button className={s.primary} onClick={()=>more(limit+15)}>기출 더 보기 ({limit}/{available.length})</button>}
        </section>}
      </div>
    </div>
  </div>
}
