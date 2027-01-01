"use client";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {useChallenge} from "./useChallenge";
import {useBoardFeedback} from "./useBoardFeedback";
import {SoundSwitch} from "@/components/StudyGame";
import {kingCards} from "@/lib/board-plans";
import type {Card} from "@/lib/lesson-links";
import {boardPages,topicSheets,type Topic} from "./board-pages";
import {composeLeaves} from "./board-pagination";
import BoardDetail from "./BoardDetail";
import {KingChronicle,chronicleSteps,chronicleAnswers,NotePlates} from "./KingChronicle";
import BoardScene from "./BoardScene";
import LessonDiagram from "./LessonDiagram";
import {diagrams,sequence} from "./lesson-diagrams";
import {pairs} from "./board-pairs";
import css from "./sarim.module.css";

const sarimSteps = [
  ["성종", "훈구를 견제하려고 사림을 등용하다", "n303-1475"],
  ["연산군", "두 사화의 단서는 사초와 폐비 윤씨", "n303-1498"],
  ["중종", "조광조의 개혁이 공신의 특권을 건드리다", "n303-1519-1"],
  ["명종", "외척의 권력 다툼에 사림도 피해를 입다", "n303-1545"],
  ["향촌", "사화 뒤에도 사림은 어떻게 살아남았을까?", "n307-1543"],
  ["1575", "사림이 동인과 서인으로 갈라지다", "n307-1575"],
  ["1589", "기축옥사로 동인이 큰 피해를 입다", "n307-1589"],
  ["1591", "정철 처분을 두고 동인이 다시 갈라지다", "n307-1591"],
  ["1683", "숙종 때 서인도 두 갈래로 갈라지다", "n307-1683"],
] as const;
const sarimAnswers = ["사장","삼사","조의제문","폐비 윤씨","조광조","현량과","위훈 삭제","윤원형","서원","향약","이조 전랑","김효원","심의겸","기축옥사","정철","남인","북인","노론","소론"];
type Props={continuous?:boolean;focus?:string;summary:{html:string;title:string};id:string;cards?:Card[];map:(event:string)=>void;practice:(event:string)=>void;count:(event:string)=>number};

export default function StudyBoard({continuous,focus,summary,id,cards=[],map,practice,count}:Props){
  const [pages,setPages]=useState<Topic[]>([]);
  const [sheet,setSheet]=useState(0);
  useEffect(()=>{
    const parsed=composeLeaves(id,topicSheets(boardPages(summary.html,summary.title,(id==="s1-04"?kingCards:cards).map(c=>c.answer))));

    setPages(parsed);
    const fromUrl=Number(new URLSearchParams(location.search).get("sheet"));
    if(!continuous&&Number.isInteger(fromUrl)&&fromUrl>0&&fromUrl<=parsed.length){setSheet(fromUrl);setIndex(parsed[fromUrl-1].rows.length-1);}
  },[id,summary.html,summary.title,continuous]);
  const page=pages[sheet-1];
  const plan=diagrams[id];
  const ordered=plan?sequence(plan).map(answer=>cards.find(c=>c.answer===answer)!):[];
  const chronicle=id==="s1-04";
  const overviewSteps=chronicle?chronicleSteps:plan?ordered.map(card=>[card.answer,card.clue,card.event!] as const):sarimSteps;
  const steps=page?page.rows.map((_,j)=>[String(j+1),page.title,""] as const):overviewSteps;
  const answers=page?page.answers:chronicle?chronicleAnswers:plan?ordered.map(c=>c.answer):sarimAnswers;
  const last=steps.length-1;
  const [index,setIndex]=useState(last);
  const [playing,play]=useState(false);
  const [seconds,speed]=useState(6);
  const [challenge,quizMode]=useState(!continuous);
  const quiz=challenge&&answers.length>0;
  const game=useChallenge(id,[chronicle?chronicleAnswers:plan?ordered.map(c=>c.answer):sarimAnswers,...pages.map(p=>p.answers)],sheet,!continuous);
  const {shown,locked}=game;
  const choices=game.round||(challenge&&answers.length)?game.playable:[0,...pages.map((_,i)=>i+1)];
  const prev=choices.filter(n=>n<sheet).at(-1);
  const next=choices.find(n=>n>sheet);
  const {feedback}=useBoardFeedback(quiz);

  const [year,heading,event]=steps[index];
  const total=quiz||page?0:count(event);

  const [expanded,expand]=useState(false);
  const [small,setSmall]=useState(false);
  const [reading,setReading]=useState(true);
  const narrow=small&&(reading||quiz);
  const board=useRef<HTMLElement>(null);
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setSmall(entry.contentRect.width<760));
    if(board.current)observer.observe(board.current);
    return ()=>observer.disconnect();
  },[expanded]);
  useEffect(()=>{
    if(!expanded)return;
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!document.querySelector("dialog[open]"))expand(false)};
    const overflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    window.addEventListener("keydown",escape);
    return ()=>{document.body.style.overflow=overflow;window.removeEventListener("keydown",escape)};
  },[expanded]);
  const paper=useRef<HTMLDivElement>(null);
  const [autoAsk,setAutoAsk]=useState(false);
  function turn(n:number){
    if(n<0||n>pages.length)return;
    setAutoAsk(true);
    setSheet(n);
    setIndex(n?pages[n-1].rows.length-1:overviewSteps.length-1);
    game.pick(null);play(false);
    const url=new URL(location.href);
    if(n)url.searchParams.set("sheet",String(n));
    else url.searchParams.delete("sheet");
    window.history.replaceState(null,"",url);
    paper.current?.scrollTo(0,0);
    if(!expanded&&board.current){
      const top=board.current.getBoundingClientRect().top;
      const offset=parseFloat(getComputedStyle(board.current).getPropertyValue("--lesson-content-top"))||180;
      if(top<offset-10)window.scrollBy(0,top-offset);
    }
  }
  const selectedBlank=useRef<Element|null>(null);
  const options=useRef<HTMLDivElement>(null);
  const question=game.question;
  const unanswered=answers.findIndex((_,i)=>!shown.includes(i));
  function askNext(){
    if(unanswered<0)return;
    const target=paper.current?.querySelector<HTMLElement>(`[data-slot="${unanswered}"]`);
    if(!target)return;
    selectedBlank.current=target;
    game.prompt(unanswered);
  }
  useEffect(()=>{
    if(!autoAsk)return;
    setAutoAsk(false);
    if(quiz&&game.choice)askNext();
  },[autoAsk,quiz,game.choice,unanswered,sheet]);
  useEffect(()=>{
    const target=selectedBlank.current;
    if(!question||!target)return;
    if(question.selected===undefined){
      target.setAttribute("data-asking","true");
      const rect=target.getBoundingClientRect();
      const top=parseFloat(getComputedStyle(board.current!).getPropertyValue("--lesson-content-top"))||190;
      if(rect.top<top||rect.bottom>(options.current?.getBoundingClientRect().top??innerHeight)-10)
        target.scrollIntoView({block:"center",behavior:"instant"});
      options.current?.querySelector("button")?.focus({preventScroll:true});
    }
    function escape(e:KeyboardEvent){
      if(e.key==="Escape"){game.pick(null);(target as HTMLElement).focus({preventScroll:true})}
    }
    window.addEventListener("keydown",escape);
    return ()=>{target.removeAttribute("data-asking");window.removeEventListener("keydown",escape)};
  },[question]);
  function mark(i:number,target:Element){
    if(!shown.includes(i)&&target.getBoundingClientRect().bottom>innerHeight-(game.choice?205:125)){
      target.scrollIntoView({block:"center",behavior:"instant"});
    }
    if(game.choice&&!shown.includes(i)&&game.prompt(i)){
      selectedBlank.current=target;
      return;
    }
    feedback(target,!shown.includes(i));
    game.flip(i);
  }
  function jump(n:number,run=false){
    if(page&&n===0)paper.current?.scrollTo(0,0);
    setIndex(n);
    play(run&&n<last);
  }
  useEffect(()=>{
    if(!playing)return;
    const id=setTimeout(()=>jump(index+1,true),seconds*1000);
    return ()=>clearTimeout(id);
  },[index,playing,seconds]);
  useEffect(()=>{
    if(!playing||(!page&&!narrow&&!chronicle&&!plan))return;
    const start=page?.blocks.find(b=>index>=b.start&&index<b.start+b.page.rows.length)?.start;
    const root=start===undefined?paper.current:paper.current?.querySelector('[data-block="'+start+'"]');
    const step=root?.querySelector('[data-step="'+(index+1-(start??0))+'"]');
    if(step&&(step.getBoundingClientRect().bottom>innerHeight-30||step.getBoundingClientRect().top<200))
      step.scrollIntoView({block:"center",behavior:"instant"});
  },[index,page,playing,narrow,chronicle,plan]);
  function toggle(){
    play(false);setIndex(last);game.pick(null);
    setAutoAsk(!challenge);
    if(!challenge&&!answers.length)turn(game.playable.find(n=>n>sheet)??game.playable[0]??0);
    quizMode(!challenge);
  }

  const ink="#243440", blue="#19618c", red="#b03947", green="#126a57", ochre="#a15b16";
  function label(x:number,y:number,text:string,color=ink,size=21){
    return <text x={x} y={y} fill={color} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>;
  }
  function line(d:string,color=ink,arrow=true,width=2){
    return <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength="1"
      strokeLinecap="round" strokeLinejoin="round" markerEnd={arrow?"url(#pen-"+color.slice(1)+")":undefined}/>;
  }
  function ring(x:number,y:number,text:string,color:string,w=70){
    return <g transform={`translate(${x} ${y})`}>
      <ellipse rx={w/2} ry={18} fill="#fffdf5" stroke={color} strokeWidth="2" transform="rotate(-5)"/>
      {label(0,0,text,color,25)}
    </g>;
  }
  function word(i:number,x:number,y:number,w:number,color=red,size=21){
    const open=shown.includes(i);
    const click=(target:SVGElement)=>mark(i,target);
    const h=narrow?28:30;
    if(!quiz||locked(i))return <g>
      <path pathLength="1" d={`M${x-w*.44} ${y+size*.27}l${w*.88} -2`} stroke="#ffda62" opacity=".58" strokeWidth={size*.44}/>
      {label(x,y,answers[i],color,size)}
    </g>;
    return <g role="button" tabIndex={0} data-slot={i} data-glint={i%7} aria-pressed={open} className={css.blank}
      aria-label={open?answers[i]+" 다시 가리기":(i+1)+"번 정답 보기"}
      onClick={e=>click(e.currentTarget)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)click(e.currentTarget)}}}>
      <rect x={x-w/2} y={y-h/2} width={w} height={h} rx="5" fill={open?"#fff3bd":"#086357"} stroke={open?"#498379":"#e8ac36"} strokeWidth={open?1:1.7}/>
      {label(x,y,open?answers[i]:String(i+1),open?color:"#fff",open?size:18)}
      {!open&&<g transform={`translate(${x+w/2-3} ${y-h/2+3})`} aria-hidden="true">
        <path className={css.twinkle} fill="#ffdb61" stroke="#fff9dc" strokeWidth="1" d="M0 -8 Q1 -1 7 0 Q1 1 0 8 Q-1 1 -7 0 Q-1 -1 0 -8Z"/>
      </g>}
    </g>;
  }
  function part(n:number,body:ReactNode){
    if(index<n)return null;
    return <g className={css.step} data-step={n+1}>{body}</g>;
  }

  const full=!quiz;
  const withPlates=!page&&!chronicle&&full&&index===last;
  const mobileHeight=572;
  const pair=pairs[id];
  function details(page:Topic,number:number,until:number){
    return <div className={css.topic} data-dense={page.rows.length>=5} data-note={id} key={number}>
    {page.blocks.map(({page:block,start,ordinal},i)=>until>=start&&<div key={start} data-block={start} data-heading={block.title!==page.blocks[i-1]?.page.title}>
      <BoardDetail showRoute={!page.blocks.slice(0,i).some(b=>b.page.title===block.title&&b.page.rows.every(row=>row.length===1))} pages={pages} id={id} sheet={ordinal} page={block} index={Math.min(until-start,block.rows.length-1)}
        quiz={quiz} locked={locked} shown={shown} toggle={mark}/>
    </div>)}
  </div>;
  }
  const diagram=page?details(page,sheet,index):chronicle?
    <KingChronicle pages={pages} index={index} quiz={quiz} locked={locked} shown={shown} toggle={mark} map={map}/>:plan?
    <LessonDiagram id={id} cards={ordered} pages={pages} index={index} quiz={quiz} locked={locked} shown={shown} toggle={mark} map={map} narrow={narrow}/>:<svg
    viewBox={narrow?"0 0 400 "+(mobileHeight+(full?694:0)):full?"0 0 1380 644":"0 0 1040 516"}
    className={css.paper} data-reading={narrow}
    aria-label="사림과 붕당의 전개" role="group">
    <defs>{[ink,blue,red,green,ochre].map(c=><marker key={c} id={"pen-"+c.slice(1)} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" overflow="visible">
      <path d="M1 1L6.5 4L1 7" stroke={c} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    </marker>)}</defs>
    {full&&<g transform={narrow?`translate(0 ${mobileHeight})`:undefined}><BoardScene id={id} compact={narrow}/></g>}
    <g transform={full&&!narrow?"translate(0 125)":undefined}>
      {narrow?MobileSheet():WideSheet()}
    </g>
  </svg>;

  function WideSheet(){
    return <>
      <g className={css.guides}>
        <path d="M20 48H1018 M214 14V484 M584 14V399"/>
        {label(108,25,"①  성종의 등용",ink,24)}
        {label(395,25,"②  네 번의 사화",ink,24)}
        {label(803,25,"③  사림 집권과 붕당 분화",ink,24)}
      </g>
      {part(0,<>
        {ring(108,88,"훈구",blue,86)}
        {label(108,126,"세조 때 공신",blue)}
        {label(108,154,"중앙 · 대토지")}
        {word(0,71,183,50,blue)}{label(145,183,"(문장) 중시",ink,19)}
        {line("M84 202 Q82 244 85 285",blue)}
        {line("M134 285 Q137 247 134 202",red)}
        {label(51,246,"탄압",blue,19)}{label(166,246,"견제",red,19)}
        {ring(108,312,"사림",red,86)}
        {label(108,347,"지방 중소 지주",red)}
        {label(108,377,"성종이 김종직 등용")}
        {line("M108 395v21",red)}
        {word(1,81,439,57,red,23)}{label(139,439,"진출")}
        {line("M109 458v18H201",red,false,3)}
      </>)}
      {part(1,<>
        {line("M161 221 Q199 189 198 121 Q198 115 228 115",ochre)}
        {label(278,81,"연산군",ochre,22)}
        {line("M248 99h-10v85h12",ochre,false)}
        {label(271,117,"1498",blue,18)}{label(351,117,"무오사화",red,22)}
        {line("M400 117h26")}
        {label(498,87,"김일손의 사초",ink,19)}{word(2,498,117,102)}
        {label(271,175,"1504",blue,18)}{label(351,175,"갑자사화",red,22)}
        {line("M400 175h26")}{word(3,479,175,94)}{label(548,175,"사사",ink,18)}
      </>)}
      {part(2,<>
        {label(271,217,"중종",ochre)}
        {label(271,250,"1519",blue,18)}{label(351,250,"기묘사화",red,22)}
        {line("M400 250h26")}{word(4,469,250,74)}{label(535,250,"개혁")}
        {line("M472 269v12H277v11",blue,false)}
        {line("M410 282v10 M530 293v-12h-58",blue,false)}
        {word(5,278,310,80,blue)}{label(409,310,"소격서 폐지",blue,20)}{word(6,527,310,92,blue)}
      </>)}
      {part(3,<>
        {label(271,353,"명종",ochre)}
        {label(271,382,"1545",blue,18)}{label(351,382,"을사사화",red,22)}
        {line("M400 382h26")}
        {label(499,349,"소윤이 대윤 제거",ink,19)}{word(7,496,382,87)}
      </>)}
      {part(4,<>
        {line("M201 476Q355 480 594 475Q624 475 624 453",red,true,3)}
        {label(391,420,"★ 사림의 버팀목, 향촌",green,23)}
        {word(8,274,454,55,green)}{label(346,454,"후학 양성",ink,18)}
        {word(9,442,454,55,green)}{label(518,454,"향촌 자치",ink,18)}
        {ring(629,431,"집권",red,75)}{label(628,397,"선조",ochre)}
      </>)}
      {part(5,<>
        {line("M628 381Q625 352 629 320",red,true,2.8)}
        {label(632,294,"1575",red,27)}
        {word(10,650,258,108,ink,23)}{label(651,225,"임명 갈등",ink,20)}
        {line("M650 205Q647 130 655 130H710",blue,true,2.5)}
        {line("M705 258Q750 255 750 353",red,true,2.5)}
        {ring(752,130,"동인",blue)}
        {word(11,752,168,75,blue)}{label(752,198,"신진 사림",blue,18)}
        {ring(752,380,"서인",red)}
        {word(12,752,418,75)}{label(752,448,"기성 사림",red,18)}
      </>)}
      {part(6,<>
        {label(911,72,"1589  정여립 사건",ochre,20)}
        {line("M805 106H782l-8 8",ochre)}
        {word(13,852,105,94,ochre)}{label(955,105,"동인 피해",ink,19)}
      </>)}
      {part(7,<>
        {line("M789 133H908v21",blue)}
        {label(850,173,"1591",blue)}{word(14,908,173,55,blue)}{label(972,173,"처분",ink,20)}
        {line("M910 190v15h-59v18 M910 205h61v18",blue,false)}
        {line("M851 212v15",blue)}{line("M971 212v15",blue)}
        {word(15,851,249,64,blue,25)}{word(16,971,249,64,blue,25)}
        {label(851,281,"온건",ink,19)}{label(971,281,"강경",ink,19)}
      </>)}
      {part(8,<>
        {label(908,330,"1683  숙종",ochre,21)}
        {label(908,357,"남인 처벌 · 회니시비",ink,18)}
        {line("M789 380H971v24",red)}{line("M851 380v24",red)}
        {word(17,851,427,64,red,25)}{word(18,971,427,64,red,25)}
        {label(851,462,"송시열",ink,20)}{label(971,462,"윤증",ink,20)}
      </>)}
    </>;
  }
  function MobileSheet(){
    return <>
      {part(0,<>
        {ring(72,28,"훈구",blue)}{ring(328,28,"사림",red)}
        {line("M115 23H285",blue)}{line("M285 40H115",red)}
        {label(200,12,"탄압",blue,16)}{label(200,55,"견제",red,16)}
        {label(75,65,"세조 공신",ink,18)}{label(325,65,"성종의 등용",ink,18)}
        {word(0,49,89,50,blue,19)}{label(103,89,"중시",ink,18)}
        {word(1,298,89,50,red,19)}{label(353,89,"진출",ink,18)}
        {line("M200 69v39",ink)}
      </>)}
      {part(1,<>
        {label(200,124,"①  네 번의 사화",ink,22)}
        {label(41,155,"연산군",ochre,18)}
        {line("M81 145h-7v42h7",ochre,false)}
        {label(111,151,"1498",blue,18)}{label(175,151,"무오사화",red,19)}
        {line("M215 151h16")}{word(2,277,151,84,ink,18)}{label(354,151,"김일손",ink,17)}
        {label(111,181,"1504",blue,18)}{label(175,181,"갑자사화",red,19)}
        {line("M215 181h16")}{word(3,280,181,88,ink,18)}{label(350,181,"사사",ink,17)}
      </>)}
      {part(2,<>
        {label(43,211,"중종",ochre,18)}{label(111,211,"1519",blue,18)}
        {label(175,211,"기묘사화",red,19)}{line("M215 211h16")}{word(4,278,211,77,ink,18)}{label(350,211,"개혁",ink,17)}
        {line("M318 216v24h-16",blue)}
        {word(5,85,243,72,blue,18)}{label(174,243,"소격서 폐지",blue,17)}{word(6,260,243,81,blue,18)}
      </>)}
      {part(3,<>
        {label(43,275,"명종",ochre,18)}{label(111,275,"1545",blue,18)}
        {label(175,275,"을사사화",red,19)}{line("M215 275h16")}{word(7,273,275,72,ink,18)}{label(346,275,"(소윤)",ink,18)}
      </>)}
      {part(4,<>
        {line("M14 110Q7 112 9 301q0 15 21 15",green)}
        {word(8,61,316,46,green,19)}{label(99,316,"+",ink,17)}{word(9,136,316,48,green,19)}
        {line("M168 316h58",green)}{label(302,316,"선조 때 사림 집권",green,19)}
      </>)}
      {part(5,<>
        {label(91,355,"②  1575",ink,22)}{word(10,188,355,97,ink,20)}{label(295,355,"임명 갈등",ink,19)}
        {line("M188 370v9H58v10",blue)}{line("M188 379H257v10",red)}
        {ring(58,411,"동인",blue)}{word(11,138,411,72,blue,20)}
        {ring(257,411,"서인",red)}{word(12,338,411,72,red,20)}
      </>)}
      {part(6,<>{label(48,448,"1589",ochre,18)}{word(13,129,448,92,ochre,18)}</>)}
      {part(7,<>
        {label(38,479,"1591",blue,18)}{word(14,94,479,50,blue,18)}{label(147,479,"처분",ink,18)}
        {line("M98 495v6H52v10",blue)}{line("M98 501h48v10",blue)}
        {word(15,52,530,56,blue)}{word(16,146,530,56,blue)}
        {label(52,556,"온건",ink,17)}{label(146,556,"강경",ink,17)}
      </>)}
      {part(8,<>
        {label(300,448,"1683  숙종",ochre,18)}
        {label(300,479,"남인 처벌 · 회니시비",ink,17)}
        {line("M300 495v6h-48v10",red)}{line("M300 501h48v10",red)}
        {word(17,252,530,56)}{word(18,348,530,56)}
        {label(252,556,"송시열",ink,17)}{label(348,556,"윤증",ink,17)}
      </>)}
    </>;
  }
  useEffect(()=>{
    if(!continuous||!pages.length||!board.current)return;
    const nodes=Array.from(board.current.querySelectorAll<HTMLElement>("[data-block] [data-step]"));
    const clean=(s:string)=>s.replace(/\s/g,"");
    const terms=(chronicle?kingCards:cards).filter(c=>c.event).sort((a,b)=>b.answer.length-a.answer.length);
    for(const node of nodes){
      const text=clean(node.textContent??"");
      const match=terms.find(c=>text.startsWith(clean(c.answer)));
      if(match)node.dataset.mapEvent=match.event;
    }
    if(!focus)return;
    const target=nodes.find(n=>n.dataset.mapEvent===focus)??board.current.querySelector<HTMLElement>("[data-map-event='"+CSS.escape(focus)+"']");
    if(!target)return;
    target.dataset.focus="true";
    const frame=requestAnimationFrame(()=>target.scrollIntoView({block:"center",behavior:"instant"}));
    return ()=>{cancelAnimationFrame(frame);delete target.dataset.focus};
  },[continuous,pages,focus,chronicle,cards]);
  if(continuous)return <section ref={board} className={css.board+" "+css.reader} data-book={id} aria-label="도식 요약">
    <div className={css.sheet} data-study-card data-detail="true" data-plates="true">
      {pair&&<div className={css.pair}><strong>{pair[0]}</strong>{pair.slice(1).map(t=><div key={t}>{t}</div>)}</div>}
      {diagram}
      {withPlates&&<NotePlates id={id} pages={pages}/>}
      {pages.map((p,i)=>details(p,i+1,p.rows.length-1))}
    </div>
  </section>;
  const pct=game.total?Math.floor(game.seen*100/game.total):0;
  const panel=<section ref={board} className={expanded?css.board+" "+css.expanded:css.board} data-choosing={quiz&&!!question} data-ready={pages.length>0} aria-label="빈칸 도전">
    <div className={css.status} data-study-challenge-header>
      <div className={css.modes} role="group" aria-label="도전 방식">
        {[false,true].map(value=><button key={String(value)} aria-pressed={challenge&&game.choice===value}
          onClick={()=>{
            if(quiz&&value===game.choice){
              if(value&&!question){
                if(unanswered<0)game.reset();
                setAutoAsk(true);
              }
              return;
            }
            setAutoAsk(value);
            game.changeMode(value);quizMode(true);play(false);setIndex(last);
            if(!answers.length)turn(game.playable[0]??0);
          }}>{value?"2지선다":"빈칸"}</button>)}
      </div>
      <div className={css.score}>
        <strong>단원 진도 <b>{pct}%</b></strong>
        <progress aria-label="단원 진도" value={game.seen} max={game.total||1}/>
        <span>{game.seen} / {game.total}개 확인</span>
      </div>
      <button className={css.star} disabled={!game.stars&&!game.round} aria-pressed={!!game.round}
        onClick={()=>{const n=game.review();quizMode(true);turn(n)}}>
        {game.round?"전체 도전으로":"★ 헷갈린 것만 "+game.stars}
      </button>
      <SoundSwitch/>
      <button aria-label={expanded?"전체 화면 닫기":"전체 화면"} onClick={()=>expand(!expanded)}>{expanded?"닫기":"⛶"}</button>
    </div>
    {game.offline&&<small>이 브라우저에서는 진도가 저장되지 않아요.</small>}
    <div className={css.bar+" "+css.controls}>
      <div className={css.deck}>
        <button aria-label="이전 장" disabled={prev===undefined} onClick={()=>prev!==undefined&&turn(prev)}>‹</button>
        <select aria-label="도전 목차" value={sheet} onChange={e=>turn(Number(e.target.value))}>
          {(choices.includes(sheet)?choices:[...choices,sheet].sort((a,b)=>a-b)).map(n=>
            <option key={n} value={n}>{n+1}. {n?pages[n-1].title:"한눈에 보는 전체 흐름"}</option>)}
        </select>
        <button aria-label="다음 장" disabled={next===undefined} onClick={()=>next!==undefined&&turn(next)}>›</button>
      </div>
      {!quiz&&!last?<strong>{page?.rows[0].flat().some(p=>p.image)?"사진을 눌러 확대":"한 장 보기"}</strong>:!quiz?<div className={css.transport}>
        <button className={css.main} onClick={()=>playing?play(false):jump(index===last?0:index,true)}>
          {playing?"Ⅱ 일시정지":index===last?"▶ 판서 재생":"▶ 이어보기"}
        </button>
        <button aria-label="이전 판서" disabled={!index} onClick={()=>jump(index-1)}>‹</button>
        <span>{index+1} / {last+1}</span>
        <button aria-label="다음 판서" disabled={index===last} onClick={()=>jump(index+1)}>›</button>
        <select aria-label="판서 재생 속도" value={seconds} onChange={e=>speed(Number(e.target.value))}>
          <option value="9">느리게</option><option value="6">보통</option><option value="3">빠르게</option>
        </select>
      </div>:<div className={css.transport}>
        <button onClick={()=>{game.reset();setAutoAsk(true)}} disabled={!game.done}>다시 가리기</button>
        {!game.choice&&<button onClick={()=>game.reset(true)} disabled={game.done===game.amount}>정답 전체 보기</button>}
      </div>}
      <button className={css.study} aria-pressed={challenge} onClick={toggle}>{challenge?"▷ 판서 보기":"빈칸 도전"}</button>
      {!page&&!quiz&&<div className={css.track} style={{gridTemplateColumns:"repeat("+steps.length+",minmax(0,1fr))"}}>
        {steps.map(([label,title],i)=><button key={i} title={label+" · "+title} aria-current={i===index?"step":undefined} data-done={i<=index} onClick={()=>jump(i)}>{plan&&narrow?i+1:label}</button>)}
      </div>}
    </div>
    <div ref={paper} className={css.sheet} data-study-card data-study-connected data-detail={!!page||chronicle||!!plan} data-reading={narrow&&!page}
      data-pan={expanded&&small&&!narrow&&!page&&!chronicle} data-plates={full&&!page&&!chronicle}>
      {quiz?<div className={css.hint}>
        <span>{game.done===game.amount?"이 장의 빈칸을 모두 열었어요":game.choice?(question?question.index+1+"번 빈칸 · "+(question.selected===undefined?"아래에서 답을 고르세요":"채점 완료"):"번호를 누르면 보기가 열려요"):game.round?"★ 헷갈린 빈칸 복습":"답을 떠올린 뒤 번호를 눌러 보세요"}</span>
        <strong aria-live="polite">이 장 {game.done} / {game.amount}</strong>
      </div>:challenge?<div className={css.hint}>빈칸이 없는 참고 자료입니다.</div>:null}
      {!page&&full&&index===last&&pair&&<div className={css.pair}>
        <strong>{pair[0]}</strong>
        {pair.slice(1).map((text,i)=>{
          const [term,...detail]=text.split(" · ");
          return <div key={i}><b>{term}</b> {detail.join(" · ")}</div>;
        })}
      </div>}
      {diagram}
      {withPlates&&<NotePlates id={id} pages={pages}/>}
    </div>
    {quiz&&question&&createPortal(<div className={css.choices} data-study-popover role="group" aria-label="두 보기 중 선택" ref={options}>
      <div aria-live="polite">
        <strong>{question.index+1}번</strong>
        {question.selected===undefined?"빈칸에 알맞은 말은?":question.selected===answers[question.index]?"정답이에요!":"오답이에요. ★ 복습에 추가했어요."}
      </div>
      {question.options.map((text,i)=><button key={text} disabled={question.selected!==undefined}
        data-result={question.selected===undefined?undefined:text===answers[question.index]?"right":"wrong"}
        onClick={()=>game.answer(text)}>
        <b>{question.selected===undefined?i+1:text===answers[question.index]?"✓":"✕"}</b>{text}
      </button>)}
      {question.selected!==undefined&&<button className={css.advance} onClick={()=>{
        if(unanswered>=0)askNext();
        else if(next!==undefined)turn(next);
        else game.pick(null);
      }}>{unanswered>=0?"다음 문제 →":next!==undefined?"다음 장으로 →":"완료"}</button>}
      <button aria-label="보기 닫기" onClick={()=>{game.pick(null);(selectedBlank.current as HTMLElement)?.focus({preventScroll:true})}}>×</button>
    </div>,document.body)}
    {quiz&&game.picked!==null&&createPortal(<div className={css.rating} role="group" aria-label="단어 복습 표시">
      <strong aria-live="polite">{game.picked+1}. {answers[game.picked]}</strong>
      <button aria-pressed={game.isStar} onClick={()=>game.rate(true)}>★ 헷갈려요</button>
      <button onClick={()=>game.rate(false)}>✓ 기억했어요</button>
      <button aria-label="표시 닫기" onClick={()=>game.pick(null)}>×</button>
    </div>,document.body)}
    {challenge?<div className={css.links}>
      <span>{game.round?"복습 "+(choices.indexOf(sheet)+1)+" / "+choices.length:game.choice?(game.excluded?`비교 가능한 ${game.amount}개만 출제해요. 나머지 ${game.excluded}개는 빈칸 모드에서 풀 수 있어요.`:"틀린 답은 ★ 복습에 저장돼요."):"직접 연 빈칸만 진도에 반영돼요."}</span>
      {next!==undefined?<button onClick={()=>turn(next)}>다음 장으로 →</button>:
        game.round?<button onClick={()=>turn(game.review())}>복습 마치기</button>:
        <button onClick={()=>turn(0)}>첫 장으로</button>}
    </div>:page&&<div className={css.links}><button onClick={()=>turn(0)}>전체 흐름</button>{!quiz&&index<last&&<button onClick={()=>jump(last)}>전체 보기</button>}<span/>{sheet<pages.length&&<button onClick={()=>turn(sheet+1)}>다음 장으로 →</button>}</div>}
    {!page&&!quiz&&<div className={css.links}>
      {small&&!chronicle&&<button onClick={()=>{setReading(!reading);paper.current?.scrollTo(0,0)}}>{reading?"한 장 보기":"크게 읽기"}</button>}
      <span aria-live="polite">{year} · {heading}</span>{index<last&&<button onClick={()=>jump(last)}>전체 보기</button>}<button onClick={()=>map(event)}>지도 보기</button>
      {!!total&&<button onClick={()=>practice(event)}>기출 {total}문항</button>}</div>}
  </section>;
  return expanded?createPortal(panel,document.body):panel;
}
