"use client";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {useBoardFeedback} from "./useBoardFeedback";
import {SoundSwitch} from "@/components/StudyGame";
import {plans,kingCards,type Layout} from "@/lib/board-plans";
import type {Card} from "@/lib/lesson-links";
import {boardPages,type Page} from "./board-pages";
import BoardDetail from "./BoardDetail";
import BoardScene,{Finds} from "./BoardScene";
import {timelines} from "./board-scenes";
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
type Group={title:string;seq:boolean;first:number;length:number};
type Props={summary:{html:string;title:string};id:string;cards?:Card[];map:(event:string)=>void;practice:(event:string)=>void;count:(event:string)=>number};

export default function StudyBoard({summary,id,cards=[],map,practice,count}:Props){
  const [pages,setPages]=useState<Page[]>([]);
  const [sheet,setSheet]=useState(0);
  useEffect(()=>{
    const parsed=boardPages(summary.html,summary.title,(id==="s1-04"?kingCards:cards).map(c=>c.answer));
    setPages(parsed);
    const fromUrl=Number(new URLSearchParams(location.search).get("sheet"));
    if(Number.isInteger(fromUrl)&&fromUrl>0&&fromUrl<=parsed.length){setSheet(fromUrl);setIndex(parsed[fromUrl-1].rows.length-1);}
  },[id,summary.html,summary.title]);
  const page=pages[sheet-1];
  const plan=plans[id];
  const source=id==="s1-04"?kingCards:cards;
  const ordered:Card[]=[];
  const groups=plan?.[1].map(([title,seq,terms])=>{
    const first=ordered.length;
    for(const term of terms)ordered.push(source.find(card=>card.answer===term)!);
    return {title,seq,first,length:terms.length};
  });
  const overviewSteps=plan?ordered.map(card=>[card.answer,card.clue,card.event!] as const):sarimSteps;
  const steps=page?page.rows.map((_,j)=>[String(j+1),page.title,""] as const):overviewSteps;
  const answers=page?page.answers:plan?ordered.map(c=>c.answer):sarimAnswers;
  const last=steps.length-1;
  const [index,setIndex]=useState(last);
  const [playing,play]=useState(false);
  const [seconds,speed]=useState(6);
  const [quiz,quizMode]=useState(false);
  const {feedback}=useBoardFeedback(quiz);
  const [shown,reveal]=useState<number[]>([]);
  const [year,heading,event]=steps[index];
  const total=quiz||page?0:count(event);

  const [expanded,expand]=useState(false);
  const [small,setSmall]=useState(false);
  const [reading,setReading]=useState(false);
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
  function turn(n:number){
    if(n<0||n>pages.length)return;
    setSheet(n);
    setIndex(n?pages[n-1].rows.length-1:overviewSteps.length-1);
    reveal([]);play(false);
    if(!pages[n-1]?.answers.length&&n)quizMode(false);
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
  function mark(i:number,target:Element){
    feedback(target,!shown.includes(i));
    reveal(old=>old.includes(i)?old.filter(v=>v!==i):[...old,i]);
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
    if(!playing||(!page&&!narrow))return;
    const step=paper.current?.querySelector('[data-step="'+(index+1)+'"]');
    if(step&&step.getBoundingClientRect().bottom>innerHeight-30)
      step.scrollIntoView({block:"center",behavior:"instant"});
  },[index,page,playing,narrow]);
  function toggle(){
    play(false);setIndex(last);reveal([]);quizMode(!quiz);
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
    if(!quiz)return <g>
      <path pathLength="1" d={`M${x-w*.44} ${y+size*.27}l${w*.88} -2`} stroke="#ffda62" opacity=".58" strokeWidth={size*.44}/>
      {label(x,y,answers[i],color,size)}
    </g>;
    return <g role="button" tabIndex={0} aria-pressed={open} className={css.blank}
      aria-label={open?answers[i]+" 다시 가리기":(i+1)+"번 정답 보기"}
      onClick={e=>click(e.currentTarget)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)click(e.currentTarget)}}}>
      <rect x={x-w/2} y={y-h/2} width={w} height={h} rx="5" fill={open?"#fff3bd":"#e6f1ec"} stroke="#498379" strokeDasharray={open?"":"4 2"}/>
      {label(x,y,open?answers[i]:String(i+1),open?color:green,open?size:18)}
    </g>;
  }
  function part(n:number,body:ReactNode){
    if(index<n)return null;
    return <g className={css.step} data-step={n+1}>{body}</g>;
  }

  function overview(layout:Layout,groups:Group[]){
    const colors=[blue,red,green];
    const units=(text:string)=>[...text].reduce((sum,c)=>sum+(/\s/.test(c)?.32:/[a-zA-Z0-9·]/.test(c)?.55:1),0);
    const termWidth=(i:number,width:number)=>Math.min(width-4,Math.max(72,units(answers[i])*(narrow?20:27)+14));
    function entry(i:number,x:number,y:number,width:number,color:string){
      const term=answers[i], clue=steps[i][1];
      const size=Math.min(narrow?20:27,(width-14)/units(term));
      const font=narrow?17:21;
      const lines=[""];
      const available=narrow?207:width;
      for(const chunk of clue.split(/\s+(?![·→])/)){
        const last=lines.length-1;
        const next=(lines[last]+" "+chunk).trim();
        if(lines[last]&&units(next)*font>available)lines.push(chunk);
        else lines[last]=next;
      }
      return <>
        {word(i,x,y,termWidth(i,width),color,size)}
        {lines.map((text,j)=><g key={j}>{label(narrow?288:x,narrow?y+(j-(lines.length-1)/2)*17:y+33+j*21,text,ink,font)}</g>)}
      </>;
    }
    const dates=timelines[id];
    if(!narrow&&dates){
      const order=id==="s3-08"?[0,3,1,2,4,5]:dates.map((_,i)=>i);
      const gap=720/(order.length-1);
      return <>
        {line("M34 253Q400 251 1008 253",ink,true,2.6)}
        {order.map((i,j)=>{
          const x=160+gap*j,below=id==="s3-08"?i>=3:j%2===1;
          const color=i<groups[1].first?blue:red;
          const tx=id==="s3-08"?160+360*(i%3):x;
          const width=Math.min(314,gap*2-12);
          return <g key={i}>{part(i,<>
            <circle cx={x} cy={253} r="8" stroke="#fffdf7" strokeWidth="3" fill={color}/>
            {label(x,below?227:278,dates[i],ochre,21)}
            {line(below?`M${x} 265V301H${tx}V336`:`M${x} 241V207H${tx}V172`,color)}
            {entry(i,tx,below?369:55,width,color)}
          </>)}</g>;
        })}
      </>;
    }
    if(!narrow&&id==="s1-01")return <>
      {[0,1,2,3].map(i=><g key={i} transform={`translate(${130+i*260} 0)`}>
        {part(i,<>{!quiz&&<Finds index={i}/>}
          {entry(i,0,quiz?68:150,228,blue)}
          {i>0&&line(quiz?"M-159 68h58":"M-159 150h58",blue)}
        </>)}
      </g>)}
      {groups.slice(1).map(({title,first},g)=><g key={title} transform={`translate(${g*510+15} 0)`}>
        {part(first,<>{ring(250,305,title,colors[g+1],168)}
          {line("M250 328v24H126v21",colors[g+1])}</>)}
        {part(first+1,line("M250 352H374v21",colors[g+1]))}
        {[0,1].map(j=><g key={j}>{part(first+j,entry(first+j,126+j*248,402,225,colors[g+1]))}</g>)}
      </g>)}
    </>;
    if(!narrow&&id==="s6-11")return <>
      {[0,1,2].map(i=><g key={i}>{part(i,<>{entry(i,166+350*i,65,298,blue)}
        {i>0&&line(`M${310+350*(i-1)} 65h60`,blue)}</>)}</g>)}
      {part(3,<>{line("M866 180V214H262V283",red)}{label(343,251,"화북 이동",red)}</>)}
      {part(4,<>{line("M866 214H778V283",green)}{label(690,251,"충칭 잔류",green)}</>)}
      {[3,4].map(i=><g key={i}>{part(i,entry(i,i===3?262:778,327,390,i===3?red:green))}</g>)}
    </>;
    if(!narrow&&id==="s3-17")return <>
      {label(520,39,"자의대비의 상복을 얼마나 입을까?",ink,29)}
      {["효종 사망","인선왕후 사망"].map((title,g)=><g key={title} transform={`translate(${g*508+18} 0)`}>
        {part(g*2,<>{ring(247,105,title,colors[g],210)}
          {line("M247 128v28",colors[g])}
          {entry(g*2,247,182,430,colors[g])}
          {!quiz&&<>{label(117,294,g?"서인 · 9개월":"서인 · 1년",blue,23)}
            {label(377,294,g?"남인 · 1년":"남인 · 3년",red,23)}</>}
        </>)}
        {part(g*2+1,<>{line(`M${g?377:117} 319v18H247v24`,colors[g])}
          {entry(g*2+1,247,391,420,colors[g])}</>)}
      </g>)}
    </>;
    if(!narrow&&id==="s3-16")return <>
      {ring(520,40,"사림",ink,110)}
      {groups.map(({first,title},g)=>{
        const x=260+520*g,color=colors[g];
        return <g key={title}>
          {part(first,<>{line(`M520 62V78H${x}V115`,color)}
            {ring(x,140,title.replace(/에서$/,""),color,115)}
            {label(x,194,g?"송시열과 윤증의 대립":"정철 처벌을 둘러싼 갈등",color,23)}
          </>)}
          {[0,1].map(j=><g key={j}>{part(first+j,<>
            {line(`M${x} 219V250h${j?122:-122}v48`,color)}
            {entry(first+j,x+(j?122:-122),330,206,color)}
          </>)}</g>)}
        </g>;
      })}
    </>;
    if(!narrow&&["s1-04","s1-06","s2-11","s7-16"].includes(id)){
      return groups.map(({title,seq,first,length},g)=>{
        const x=176+344*g,color=colors[g];
        return <g key={title}>
          {part(first,<>{ring(x,40,title,color,Math.max(142,title.length*26+24))}
            {g>0&&<path d={`M${x-172} 20v468`} stroke="#9caa9f" strokeDasharray="4 6"/>}
          </>)}
          {id==="s2-11"&&g===2&&!quiz&&part(last,<>{line(`M${x-135} 342h270`,"#bac5be",false,1)}
            {label(x,386,"요세",green,27)}{label(x,419,"강진 · 백련 결사",ink)}</>)}
          {Array.from({length},(_,j)=>{
            const y=106+j*140;
            return <g key={j}>{part(first+j,<>
              {j>0&&(seq?line(`M${x} ${y-52}v27`,color):line(`M${x-135} ${y-44}h270`,"#bac5be",false,1))}
              {entry(first+j,x,y,296,color)}
            </>)}</g>;
          })}
        </g>;
      });
    }
    return groups.map(({title,seq,first,length},g)=>{
      const color=colors[g];
      const reverse=layout==="path"&&g%2===1;
      const row=510/groups.length, col=1032/groups.length;
      const node=(j:number)=>{
        const i=first+j;
        const bottom=j===length-1;
        if(narrow){
          const top=first*57+g*39;
          const y=top+64+j*57;
          return <>
            {!j&&<>{label(200,top+19,title,color,21)}
              {line("M20 "+(top+30)+" Q200 "+(top+33)+" 380 "+(top+29),color,false,1.3)}</>}
            {seq&&j>0&&line("M100 "+(y-39)+"v20",color)}
            {!seq&&line("M21 "+y+"h-9v"+(bottom?0:57),color,false)}
            {entry(i,101,y,155,color)}
          </>;
        }
        if(layout==="pillars"){
          const x=4+col*(g+.5),left=x-col/2+18,h=437/length,y=65+h*(j+.5)-21;
          return <>
            {!j&&<>
              {!!g&&<g className={css.guides}><path d={"M"+(left-18)+" 15v483"}/></g>}
              {ring(x,33,title,color,Math.max(148,title.length*24+18))}
            </>}
            {seq&&j>0&&line("M"+(x-col*.42)+" "+(y-h+11)+"q-9 "+(h/2)+" 0 "+(h-12),color)}
            {!seq&&line("M"+(left+14)+" "+y+"h-12"+(bottom?"":"v"+h),color,false)}
            {entry(i,x+6,y,col-64,color)}
          </>;
        }
        if(layout==="tree"){
          const x=4+col*(g+.5),left=x-col/2+30,h=400/length,y=92+h*(j+.5)-22;
          const tip=x+20-termWidth(i,col-104)/2-8;
          return <>
            {!j&&<>
              {ring(x,38,title,color,Math.max(160,title.length*24+22))}
              {line("M"+x+" 59v13H"+left+"V"+y,color,false)}
            </>}
            {j>0&&line(`M${left} ${y-h}V${y}`,color,false)}
            {j>0&&seq&&line(`M${left} ${y-h*.65}v${h*.15}`,color)}
            {line(`M${left} ${y}H${tip}`,color)}
            {entry(i,x+20,y,col-104,color)}
          </>;
        }
        const h=8+row*g, path=layout==="path";
        const start=path?18:190;
        const span=(1020-start)/length;
        const x=start+span*((reverse?length-j-1:j)+.5);
        const y=h+row/2-(path?11:23);
        const edge=x+(reverse?1:-1)*span/2;
        // Turn from the last term of the previous row into this one, even
        // when the two rows contain different numbers of terms.
        function turnPath(){
          const prevSpan=(1020-start)/groups[g-1].length;
          const sign=reverse?1:-1;
          const rail=edge-sign*6;
          const from=edge-sign*(prevSpan/2-termWidth(i-1,prevSpan-42)/2-5);
          const to=x+sign*(termWidth(i,span-42)/2+8);
          return `M${from} ${y-row} H${rail-sign*10} q${sign*10} 0 ${sign*10} 10 V${y-10} q0 10 ${-sign*10} 10 H${to}`;
        }
        return <>
          {!j&&<>
            {g>0&&!path&&<g className={css.guides}><path d={"M12 "+h+"h1016"}/></g>}
            {path?<>{label(520,h+22,title,color,24)}
              {line("M390 "+(h+36)+"q130 3 260 -2",color,false,1.5)}</>
              :<>{label(91,y+18,title,color,Math.min(22,146/units(title)))}{line("M166 "+(y-19)+"h12v75h-12",color,false,2.5)}</>}
            {path&&g>0&&line(turnPath(),color)}
          </>}
          {j>0&&seq&&line("M"+(edge+(reverse?14:-14))+" "+y+"h"+(reverse?-28:28),color,true,2.5)}
          {j>0&&!seq&&label(edge,y,"✦",ochre,15)}
          {entry(i,x,y,span-42,color)}
        </>;
      };
      return <g key={title}>{Array.from({length},(_,j)=><g key={j}>{part(first+j,node(j))}</g>)}</g>;
    });
  }

  const full=!quiz;
  const mobileHeight=groups?ordered.length*57+groups.length*39+8:572;
  const diagram=page?<BoardDetail id={id} sheet={sheet} key={sheet} page={page} index={index} quiz={quiz} shown={shown} toggle={mark}/>:<svg
    viewBox={narrow?"0 0 400 "+(mobileHeight+(full?694:0)):full?"0 0 1380 644":"0 0 1040 516"}
    className={css.paper} data-reading={narrow}
    aria-label={groups?groups.map(g=>g.title).join(" · "):"사림과 붕당의 전개"} role="group">
    <defs>{[ink,blue,red,green,ochre].map(c=><marker key={c} id={"pen-"+c.slice(1)} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" overflow="visible">
      <path d="M1 1L6.5 4L1 7" stroke={c} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    </marker>)}</defs>
    {full&&<g transform={narrow?`translate(0 ${mobileHeight})`:undefined}><BoardScene id={id} compact={narrow}/></g>}
    <g transform={full&&!narrow?"translate(0 125)":undefined}>
      {groups?overview(plan[0],groups):narrow?MobileSheet():WideSheet()}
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
  const panel=<section ref={board} className={expanded?css.board+" "+css.expanded:css.board} aria-label="단원 판서">
    <div className={css.bar}>
      <div className={css.deck}>
        <button aria-label="이전 장" disabled={!sheet} onClick={()=>turn(sheet-1)}>‹</button>
        <select aria-label="판서 목차" value={sheet} onChange={e=>turn(Number(e.target.value))}>
          <option value={0}>1. 한눈에 보는 전체 흐름</option>
          {pages.map((p,i)=><option key={i} value={i+1}>{i+2}. {p.title}</option>)}
        </select>
        <span>{sheet+1} / {pages.length+1}장</span>
        <button aria-label="다음 장" disabled={sheet>=pages.length} onClick={()=>turn(sheet+1)}>›</button>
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
        <strong aria-live="polite">{shown.length} / {answers.length} 확인</strong>
        <button onClick={()=>reveal([])}>다시 가리기</button>
        <button onClick={()=>reveal(answers.map((_,i)=>i))}>정답 전체 보기</button>
        <SoundSwitch/>
      </div>}
      {!!answers.length&&<button className={css.study} aria-pressed={quiz} onClick={toggle}>{quiz?"판서로 돌아가기":"빈칸 암기"}</button>}
      <button aria-label={expanded?"판서 축소":"판서 확대"} onClick={()=>expand(!expanded)}>{expanded?"닫기":"⛶"}</button>
      {!page&&!quiz&&<div className={css.track} style={{gridTemplateColumns:"repeat("+steps.length+",minmax(0,1fr))"}}>
        {steps.map(([label,title],i)=><button key={i} title={label+" · "+title} aria-current={i===index?"step":undefined} data-done={i<=index} onClick={()=>jump(i)}>{plan&&narrow?i+1:label}</button>)}
      </div>}
    </div>
    <div ref={paper} className={css.sheet} data-detail={!!page} data-reading={narrow&&!page}
      data-pan={expanded&&small&&!narrow&&!page}>{diagram}</div>
    {page&&<div className={css.links}><button onClick={()=>turn(0)}>전체 흐름</button>{!quiz&&index<last&&<button onClick={()=>jump(last)}>전체 보기</button>}<span/>{sheet<pages.length&&<button onClick={()=>turn(sheet+1)}>다음 장으로 →</button>}</div>}
    {!page&&!quiz&&<div className={css.links}>
      {small&&<button onClick={()=>{setReading(!reading);paper.current?.scrollTo(0,0)}}>{reading?"한 장 보기":"크게 읽기"}</button>}
      <span aria-live="polite">{year} · {heading}</span>{index<last&&<button onClick={()=>jump(last)}>전체 보기</button>}<button onClick={()=>map(event)}>지도 보기</button>
      {!!total&&<button onClick={()=>practice(event)}>기출 {total}문항</button>}</div>}
  </section>;
  return expanded?createPortal(panel,document.body):panel;
}
