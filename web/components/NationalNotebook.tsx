"use client";

import {useEffect,useState,useRef} from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {HomeIcon,NotebookBuddy,OutlineToggleIcon} from "./HomeIcons";
import type {Notebook as Course} from "@/lib/exam-notebook";
import {passageReviews} from "@/lib/national-passage-reviews";
import koreanQuestionReviews from "@/lib/national-korean-question-reviews.json";
import englishQuestionReviews from "@/lib/national-english-question-reviews.json";
import s from "./national-notebook.module.css";
import poolStyles from "./pool.module.css";
import paperStyles from "./civil-paper.module.css";
import { StudyPaper, StudyEmphasis } from "./StudyPaper";
import { BlankToken } from "./BlankToken";
import challengeStyles from "./blank-challenge.module.css";

const reviewedLanguage={...koreanQuestionReviews,...englishQuestionReviews} as Record<string,{title:string;summary:string}>;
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
  if(error)return <div className={s.panel} data-study-card>문제를 불러오지 못했어요. <button onClick={()=>{failed(false);retry(attempt+1)}}>다시 시도</button></div>;
  if(!loaded)return <p role="status">기출문제를 불러오는 중…</p>;
  return <><small>과거 기출 · 출제 당시 기준입니다. {loaded.question.explanation?"기존 참고 해설이 제공됩니다.":"해설이 없어 정답만 제공됩니다."}</small>
    <Practice embedded {...loaded} hideRelatedNotes hideYouTubeInCard/></>;
}
type Results=Record<string,boolean>;
const number=(i:number)=>String(i+1).padStart(2,"0");
const cards=(unit:Unit)=>[...unit.concepts.flatMap(c=>[c,...c.examples].map((p,i)=>({
  key:c.key+"-"+i,answer:p.answer,prompt:p.prompt,other:p.other,
  why:c.prompt.replace("___",c.answer),concept:c.answer,count:c.citations.length
}))),...unit.drills.map(p=>({...p,concept:""}))];
function ConceptList({unit,units,open,brief=false}:{unit:Unit;units:Unit[];open:(i:number,n:number)=>void;brief?:boolean}){
  const [active,setActive]=useState("");
  const list=brief?unit.concepts.slice(0,5):unit.concepts;
  if(!brief)return <table className={paperStyles.table}>
    <thead><tr><th scope="col">핵심 개념</th><th scope="col">기출 요약 · 정리</th></tr></thead>
    <tbody>{list.map(c=><tr key={c.key} id={"concept-"+c.key}>
      <td><div className={paperStyles.term}>{c.answer}</div><span className={paperStyles.count}>{c.citations.length}문항 출제</span></td>
      <td><ul className={paperStyles.facts}>
        <li className={paperStyles.fact}><p><StudyEmphasis body={c.prompt.includes("___")?c.prompt.replace("___",c.answer):c.prompt+" → "+c.answer} answer={c.answer}/></p></li>
        {c.examples.map((example,i)=><li key={i} className={paperStyles.fact}><p><StudyEmphasis body={example.prompt.includes("___")?example.prompt.replace("___",example.answer):example.prompt+" → "+example.answer} answer={example.answer}/></p></li>)}
        {unit.application?.key===c.key&&<li className={paperStyles.fact}><b>{unit.application.title}</b><p>{unit.application.example}</p><p>{unit.application.why}</p></li>}
      </ul>
      {c.citations.length>0&&<details className={paperStyles.sourceList} data-screen-only><summary>관련 기출 {c.citations.length}문항</summary><div className={s.refs}>{c.citations.map(([i,n,mask])=>{
        const u=units[i],q=u.questions[n],old=u.archive[n-u.questions.length];
        const year=q?q.exam.examDate.slice(0,4):old.year;
        const label=["발문","지문","①","②","③","④"].filter((_,j)=>mask&(1<<j)).join(" ");
        return <button key={i+"-"+n} onClick={()=>open(i,n)}>{year}년 {q?q.question.questionNumber:old.printed}번 <small>{label}</small> ↗</button>;
      })}</div></details>}
      </td>
    </tr>)}</tbody>
  </table>;
  return <div className={s.concepts}>
    {list.map(c=>{
      const expanded=active===c.key;
      const [a,b]=c.prompt.split("___");
      return <section key={c.key} id={"concept-"+c.key}>
        <div className={s.row}><h3>{c.answer}</h3>
          <button aria-expanded={expanded} onClick={()=>setActive(expanded?"":c.key)}>
            관련 기출 {c.citations.length}문항 {expanded?"⌃":"⌄"}
          </button>
        </div>
        <p>{a}<strong>{c.answer}</strong>{b}</p>
        {!brief&&c.examples.length>0&&<details className={s.drill}><summary>적용 예시 {c.examples.length}개</summary>{c.examples.map((p,i)=><p key={i} className={s.application}>적용　{p.prompt.includes("___")?p.prompt.replace("___",p.answer):p.prompt+" → "+p.answer}</p>)}</details>}
        {!brief&&unit.application?.key===c.key&&<aside className={s.caseStudy}>
          <b>{unit.application.title}</b><p>{unit.application.example}</p><p>{unit.application.why}</p>
        </aside>}
        {expanded&&<div className={s.refs}>
          {c.citations.map(([i,n,mask])=>{
            const u=units[i],q=u.questions[n],old=u.archive[n-u.questions.length];
            const year=q?q.exam.examDate.slice(0,4):old.year;
            const label=["발문","지문","①","②","③","④"].filter((_,j)=>mask&(1<<j)).join(" ");
            return <button key={i+"-"+n} onClick={()=>open(i,n)}>
              {year}년 {q?q.question.questionNumber:old.printed}번 <small>{label}</small> ↗</button>;
          })}
        </div>}
      </section>
    })}
  </div>
}
function mix<T>(items:T[]){
  const batch=items.slice();
  for(let i=batch.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [batch[i],batch[j]]=[batch[j],batch[i]];
  }
  return batch;
}

function TextbookExamples({unit,units,open}:{unit:Unit;units:Unit[];open:(i:number,n:number)=>void}){
  const [selected,setSelected]=useState(0);
  const example=unit.textbook.examples[selected];
  const item=units[example.unitIndex].questions[example.questionIndex];
  return <section id="textbook-examples" className={s.textbookExamples} data-screen-only>
    <div className={s.row}><h2>대표 기출로 이해하기</h2><small>{unit.textbook.examples.length}문항</small></div>
    <div className={s.exampleTabs} role="group" aria-label="대표 기출 선택">
      {unit.textbook.examples.map((ref,i)=><button type="button" key={ref.id+":"+ref.number} aria-pressed={selected===i}
        onClick={()=>setSelected(i)}><b>{ref.label}</b><small>{ref.year}년 {ref.printed}번</small></button>)}
    </div>
    <div className={s.exampleCard} key={example.id+":"+example.number}>
      {item?<Practice embedded exam={item.exam} question={item.question} hideRelatedNotes hideYouTubeInCard/>:
        <OlderPractice id={example.id} num={example.number}/>}
      <div className={s.row}><small>{example.year}년 국가직 기출 {example.printed}번</small>
        <button onClick={()=>open(example.unitIndex,example.questionIndex)}>기출 훈련에서 보기 ↗</button></div>
    </div>
  </section>;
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
  const pageSize=24;
  const [numberPage,setNumberPage]=useState(()=>Math.max(0,Math.floor(index/pageSize)));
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
    if(i>=0)setNumberPage(Math.floor(i/pageSize));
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
  return <div className={s.panel} data-study-card>
    <div className={s.row}>
      <div className={challengeStyles.modes}>{[true,false].map(value=>
        <button key={String(value)} aria-pressed={self===value} onClick={()=>{setSelf(value);show(false)}}>{value?"빈칸":"2지선다"}</button>)}</div>
      <strong>정답 {correct} / {all.length}</strong>
    </div>
    <progress aria-label="단원 빈칸 정답 수" value={correct} max={all.length}/>
    {queue.length>pageSize&&<div className={s.numberPager}>
      <button onClick={()=>setNumberPage(p=>p-1)} disabled={numberPage===0} aria-label="이전 빈칸 번호 범위">‹</button>
      <small>{numberPage*pageSize+1}–{Math.min(queue.length,(numberPage+1)*pageSize)} / {queue.length}번</small>
      <button onClick={()=>setNumberPage(p=>p+1)} disabled={(numberPage+1)*pageSize>=queue.length} aria-label="다음 빈칸 번호 범위">›</button>
      {index>=0&&Math.floor(index/pageSize)!==numberPage&&<button onClick={()=>setNumberPage(Math.floor(index/pageSize))}>현재 문제</button>}
    </div>}
    <nav className={s.numbers} aria-label="빈칸 선택">
      {queue.slice(numberPage*pageSize,(numberPage+1)*pageSize).map((c,offset)=>{
        const i=numberPage*pageSize+offset;
        return <button key={c.key} aria-current={i===index?"step":undefined}
          aria-label={`${i+1}번 ${results[c.key]===true?"정답":results[c.key]===false?"오답":"미풀이"}`}
          data-state={results[c.key]} onClick={()=>select(i)}>{i+1}{results[c.key]===true?" ✓":results[c.key]===false?" ×":""}</button>;
      })}
    </nav>
    {card ? <div data-study-question className={`${s.challenge} ${challengeStyles.board}`} key={card.key}>
      <small>빈칸 {index+1} / {queue.length} · {card.count===null?"기본 이론 복습":`관련 기출 ${card.count}문항`}</small>
      <h3><BlankToken prompt={card.prompt} answer={card.answer} number={index+1} revealed={solved||revealed} onReveal={self?()=>show(true):undefined}/></h3>
      {!self ? <div className={`${s.duo} ${challengeStyles.choices}`}>{(swap?[card.other,card.answer]:[card.answer,card.other]).map((opt,i)=>
        <button key={opt} disabled={solved} data-verdict={solved?(opt===card.answer?"yes":!attempt?"no":""):undefined}
          onClick={()=>mark(opt===card.answer)}><span className={challengeStyles.choiceNumber}>{solved&&opt===card.answer?"✓":i+1}</span>{opt}</button>)}</div>
      : !solved && (revealed?<div className={challengeStyles.rating}><button onClick={()=>mark(false)}>★ 헷갈려요</button><button onClick={()=>mark(true)}>✓ 기억했어요</button></div>
      : <p className={challengeStyles.hint}>답을 떠올린 뒤 번호를 눌러 보세요.</p>)}
      {solved && <div data-study-feedback aria-live="polite" className={s.feedback}>
        <strong>{attempt?"정답이에요!":"다시 짚어볼게요."}　{card.answer}</strong>
        <p>{card.prompt.includes("___")?card.prompt.replace("___",card.answer):card.prompt+" → "+card.answer}</p>
        {card.answer!==card.concept&&<p>{card.why}</p>}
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

export default function NationalNotebook({course,base,examLabel="9급 국가직 일반행정",subjects}:{course:Course;base:string;examLabel?:string;subjects?:{label:string;href:string}[]}) {
  const {units,slug,subject}=course;
  const [idx,setIdx]=useState(0);
  const [tocOpen,setTocOpen]=useState(true);
  useEffect(()=>{setTocOpen(!window.matchMedia("(max-width:900px)").matches)},[]);
  const [view,setView]=useState<View>("core");
  const [q,setQ]=useState(0);
  const [query,filter]=useState("");
  const [results,setResults]=useState<Results>({});
  const [ready,init]=useState(false);
  const storage="gcnote:general:concepts:v1:"+slug;
  const current=useRef<HTMLButtonElement>(null);
  const area=useRef<HTMLDivElement>(null);
  const unit=units[idx];
  const [year,setYear]=useState("");
  const [limit,more]=useState(8);
  const papers=papersFor(unit);
  const paper=papers[q];
  const related=view==="quiz"&&paper?units.flatMap((u,i)=>u.concepts.flatMap(c=>
    c.citations.some(([j,k])=>{
      const dest=units[j],item=dest.questions[k],old=dest.archive[k-dest.questions.length];
      return item?item.id===paper.id&&item.question.questionNumber===paper.number:old.id===paper.id&&old.number===paper.number;
    })?[{i,c}]:[])):[];
  const years=Array.from(new Set(papers.map(p=>p.year)));
  const available=papers.map((p,i)=>({...p,i})).filter(p=>!year||p.year===year);
  const pos=available.findIndex(p=>p.i===q);

  const allCards=units.flatMap(cards);
  const conceptCount=units.reduce((sum,u)=>sum+u.concepts.length,0);
  const total=course.count;
  useEffect(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem(storage)||"{}");
      if(saved && typeof saved==="object") setResults(saved);
    }catch{}
    init(true);
    function load(){
      const params=new URLSearchParams(location.search);
      const fromPaper=params.get("paper"),fromNumber=Number(params.get("no"));
      const indexFromHash=units.findIndex(u=>"#topic-"+u.topicId===location.hash);
      const indexFromPaper=fromPaper?units.findIndex(u=>papersFor(u).some(p=>p.id===fromPaper&&p.number===fromNumber)): -1;
      const i=Math.max(0,indexFromHash>=0?indexFromHash:indexFromPaper);
      const v=views.find(([id])=>id===params.get("view"));
      const num=Number(params.get("q"));
      const list=papersFor(units[i]);
      const sourceIndex=list.findIndex(p=>p.id===fromPaper&&p.number===fromNumber);
      const selected=sourceIndex>=0?sourceIndex:Number.isInteger(num)&&list[num]?num:0;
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
  function go(i:number,v:View=view,n=i===idx?q:0,selectedYear=year,push=false){
    const chosen=i===idx && selectedYear===papers[n]?.year?selectedYear:"";
    if(chosen!==year||i!==idx){setYear(chosen);more(8)}
    setIdx(i);setView(v);setQ(n);
    const url=new URL(location.href);
    url.hash="topic-"+units[i].topicId;
    url.searchParams.set("view",v);
    url.searchParams.delete("paper");url.searchParams.delete("no");
    if(chosen)url.searchParams.set("year",chosen);else url.searchParams.delete("year");
    if(n) url.searchParams.set("q",String(n)); else url.searchParams.delete("q");
    window.history[!push&&i===idx?"replaceState":"pushState"](null,"",url);
    if(area.current && area.current.getBoundingClientRect().top<68) area.current.scrollIntoView({block:"start"});
  }
  const open=(i:number,n:number)=>go(i,"quiz",n,"",true);
  const visible=units.map((u,i)=>({...u,i})).filter(u=>
    [u.title,...u.concepts.flatMap(c=>[c.answer,c.prompt]),...papersFor(u).map(p=>p.topic)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const yearFilter=<select aria-label="기출 연도" value={year} onChange={e=>{
    const value=e.target.value;
    go(idx,view,Math.max(0,papers.findIndex(p=>p.year===value)),value);
  }}><option value="">전체 연도</option>{years.map(y=><option key={y} value={y}>{y}년 ({papers.filter(p=>p.year===y).length})</option>)}</select>;
  return <div className={s.course}>
    <div className={s.intro} data-study-intro>
      <div><Link href="/civil-notes">공무원 요약노트</Link>　/　<Link href={base}>{examLabel}</Link>
      <h1>{subject} 요약노트</h1>
      <div className={`${s.subjects} ${poolStyles.subjects}`}><select aria-label="과목 변경" value={base+"/"+slug+"/notes"} onChange={e=>location.assign(e.target.value)}>{(subjects??["국어","영어","행정법","행정학"].map((name,i)=>({label:["국어","영어","행정법총론","행정학개론"][i],href:base+"/"+name+"/notes"}))).map(item=>
        <option key={item.href} value={item.href}>{item.label}</option>)}</select><Link href={base+"/"+slug+"/exam"}>전체 기출문제</Link></div></div>
      <div className={s.stats}><NotebookBuddy theme="civil"/><div>기출 개념 <b>{conceptCount}개</b> · 빈칸 <b>{allCards.filter(c=>results[c.key]===true).length} / {allCards.length}</b><br/>{course.firstYear}~2026 기출 <b>{total}문항</b></div></div>
    </div>
    <div className={s.layout} data-toc-open={tocOpen} ref={area}>
      <aside data-study-card className={s.toc} id="national-unit-toc" hidden={!tocOpen}>
        <strong>단원 목차 <small>{units.length}</small></strong>
        <input type="search" value={query} onChange={e=>filter(e.target.value)} aria-label="단원과 개념 검색" placeholder="단원·개념 검색"/>
        <nav aria-label="단원 목록">{visible.map(u=><button key={u.topicId} ref={u.i===idx?current:null} aria-current={u.i===idx?"step":undefined} onClick={()=>go(u.i)}>
          <small>{number(u.i)}</small><span>{u.title}</span><small>{view==="blank"?cards(u).filter(c=>results[c.key]===true).length+"/"+cards(u).length:papersFor(u).length||""}</small>
        </button>)}{!visible.length&&<p>검색 결과가 없어요.</p>}</nav>
        <small>{view==="blank"?"빈칸 정답 수 / 전체":"숫자는 단원 분류 문항 수"}</small>
      </aside>
      <div className={s.study}>
        <header className={s.head} data-study-header>
          <div className={s.chapter} data-study-chapter>
            <button className={s.tocToggle} aria-controls="national-unit-toc" aria-expanded={tocOpen} aria-label={tocOpen?"단원 목차 접기":"단원 목차 펼치기"} onClick={()=>setTocOpen(open=>!open)}><OutlineToggleIcon open={tocOpen}/><span>목차</span></button>
            <button aria-label="이전 단원" disabled={!idx} onClick={()=>go(idx-1)}>‹</button>
            <select value={idx} aria-label={subject+" 단원 선택"} onChange={e=>go(Number(e.target.value))}>{units.map((u,i)=>
              <option value={i} key={u.topicId}>{number(i)}. {u.title}</option>)}</select>
            <small>{idx+1} / {units.length}</small>
            <button aria-label="다음 단원" disabled={idx===units.length-1} onClick={()=>go(idx+1)}>›</button>
          </div>
          <nav data-study-tabs aria-label="학습 모드">{views.map(([id,label,icon])=>
            <button key={id} aria-pressed={view===id} onClick={()=>go(idx,id)}><HomeIcon name={icon}/>{label}</button>)}</nav>
        </header>
        {view==="core"&&<>
          <section className={s.panel} data-study-card>
            <div className={s.row}><h2>빈출 개념 먼저 보기</h2><small>빈칸 {cards(unit).length}개</small></div>
            <small>지문과 선지에 반복된 개념은 한 문항으로 셉니다. 횟수를 누르면 기출을 열 수 있어요.</small>
            <ConceptList key={unit.topicId} unit={unit} units={units} open={open} brief/>
            <div className={s.row}><button onClick={()=>go(idx,"summary")}>전체 요약 읽기 →</button><button className={s.primary} onClick={()=>go(idx,"blank")}>빈칸 도전 →</button></div>
          </section>
        </>}
        {view==="blank"&&ready&&<Challenge key={unit.topicId} unit={unit} results={results} save={save} last={idx===units.length-1} advance={()=>go(idx+1)}/>}
        {view==="summary"&&<StudyPaper exam={examLabel} subject={subject} chapter={number(idx)} heading={unit.title}>
          <h3 className={paperStyles.sectionTitle}>기본 이론 · 비교 정리</h3>
          {unit.textbook.examples.length>0&&<button className={s.exampleJump} data-screen-only onClick={()=>document.getElementById("textbook-examples")?.scrollIntoView({block:"start",behavior:"smooth"})}>대표 기출 {unit.textbook.examples.length}개 ↓</button>}
          <div className={s.body} dangerouslySetInnerHTML={{__html:unit.textbook.html}}/>
          {unit.textbook.examples.length>0&&<TextbookExamples key={"examples-"+unit.topicId} unit={unit} units={units} open={open}/>}
          {unit.textbook.examples.length>0&&<section className={s.printExamples}>
            <h3>대표 기출과 해설</h3>
            {unit.textbook.examples.map(ref=>{
              const item=units[ref.unitIndex].questions[ref.questionIndex];
              return <div key={ref.id+":"+ref.number} className={s.printExample}>
                <b>{ref.year}년 {ref.printed}번 · {ref.label}</b>
                {item&&<><p>{item.question.content}</p>{item.question.passage&&<p>{item.question.passage}</p>}{(item.question.imageUrls??(item.question.imageUrl?[item.question.imageUrl]:[])).map((src,index)=><img key={src} src={src} loading="lazy" alt={`기출 지문 자료 ${index+1}`}/>)}
                  <ol>{item.question.choices.slice(0,item.question.choiceCount??item.question.choices.length).map((choice,i)=><li key={i}>{choice}{(item.question.choiceImageUrls?.[i]??(item.question.choiceImages?.[i]?[item.question.choiceImages[i]!]:[])).map((src,index)=><img key={src} src={src} loading="lazy" alt={`${i+1}번 선택지 자료 ${index+1}`}/>)}</li>)}</ol>
                  <p><b>정답 {(item.question.acceptedAnswers ?? [item.question.correctAnswer]).join("·")}번</b> {item.question.explanation}</p>
                </>}
              </div>;
            })}
          </section>}
          <div className={s.body} dangerouslySetInnerHTML={{__html:unit.textbook.comparisonHtml}}/>
          <details className={s.sourceList} data-screen-only>
            <summary>학습 기준 자료</summary>
            {unit.textbook.sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a>)}
          </details>
          <h3 className={paperStyles.sectionTitle}>기출 핵심 개념 · {unit.concepts.length}개</h3>
          <ConceptList key={unit.topicId} unit={unit} units={units} open={open}/>
        </StudyPaper>}
        {view==="quiz"&&paper ? <div className={s.practice}>
          <div className={s.row}><strong>단원 기출 {available.length}문항</strong>{yearFilter}</div>
          <div className={s.row}>
            <select aria-label="연결 기출 선택" value={q} onChange={e=>go(idx,"quiz",Number(e.target.value))}>{available.map(p=>
              <option key={p.i} value={p.i}>{p.year}년 {p.printed}번 · {p.topic}</option>)}</select>
            <small>{pos+1} / {available.length}</small>
            <button disabled={pos<=0} onClick={()=>go(idx,"quiz",available[pos-1].i)}>이전</button>
            <button disabled={!available[pos+1]} onClick={()=>go(idx,"quiz",available[pos+1].i)}>다음</button>
          </div>
          {paper.topic.startsWith("공통 지문 누락") && <div className={s.caseStudy}>
            <strong>공통 지문 보충 자료</strong>
            {passageReviews[paper.id+":"+paper.number]?<>
              <p>{passageReviews[paper.id+":"+paper.number].summary}</p>
              <small>원본 데이터에 지문이 없어 별도 자료를 대조한 요약입니다.</small>{" "}
              <a href={passageReviews[paper.id+":"+paper.number].source} target="_blank" rel="noopener noreferrer">참고 자료 열기 ↗</a>
            </>:<p>원본 데이터에 공통 지문이 빠져 있습니다.</p>}
          </div>}
          {unit.questions[q]?<Practice embedded key={unit.questions[q].question.id} exam={unit.questions[q].exam} question={unit.questions[q].question} hideRelatedNotes hideYouTubeInCard/>:
          <OlderPractice key={paper.id+"-"+paper.number} id={paper.id} num={paper.number}/>}
          {reviewedLanguage[paper.id+":"+paper.number]&&<details className={s.drill}>
            <summary>선지 판단 근거 · {reviewedLanguage[paper.id+":"+paper.number].title}</summary>
            <p>{reviewedLanguage[paper.id+":"+paper.number].summary}</p>
          </details>}
          {related.length>0&&<details className={s.drill}>
            <summary>이 문제의 출제 개념 {related.length}개</summary>
            <div className={s.refs}>{related.map(({i,c})=><button key={c.key} onClick={()=>{
              go(i,"summary",0,"",true);
              requestAnimationFrame(()=>document.getElementById("concept-"+c.key)?.scrollIntoView({block:"center"}));
            }}>{c.answer} · {c.citations.length}문항 ↗</button>)}</div>
          </details>}
          <div className={s.row}><Link prefetch={false} href={base+"/"+slug+"/exam/"+paper.id+"/"+paper.number}>회차에서 보기 ↗</Link>
          {available[pos+1] && <button className={s.primary} onClick={()=>go(idx,"quiz",available[pos+1].i)}>다음 기출 →</button>}</div>
        </div> : view!=="blank" && <section className={s.panel} data-study-card>
          <div className={s.row}><h2>단원 분류 기출 {available.length}문항</h2>{yearFilter}<Link href={base+"/"+slug+"/exam"}>전체 회차 →</Link></div>
          {!papers.length&&<p>이 단원에 직접 연결한 문제가 없어요.</p>}
          {available.slice(0,limit).map(p=><button className={s.question} key={p.i} onClick={()=>go(idx,"quiz",p.i)}>
            <small>{p.year}년</small><b>{p.printed}번</b><span>{p.secondary&&<small>연관 개념 · </small>}{p.topic}</span>풀기 ›</button>)}
          {limit<available.length&&<button className={s.primary} onClick={()=>more(limit+15)}>기출 더 보기 ({limit}/{available.length})</button>}
        </section>}
      </div>
    </div>
  </div>
}
