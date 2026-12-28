"use client";

import {useEffect,useState} from "react";
import {places,scenes} from "../../../public/imjin/scenes";
import {mapProject} from "@/lib/history-map";
import {StrategyToken} from "./StrategyMapSymbols";
import css from "./campaign.module.css";

const point=(name:string)=>{
  const [lon,lat]=places[name as keyof typeof places];
  return mapProject({lon,lat});
};
const sides:Record<string,string>={R:"#cd392c",B:"#00757b",G:"#ffbf34"};
export const battles=scenes.slice(1,-1).map(([date,title,summary,focus,names,lines,detail,tactic],i)=>{
  const routes=lines?lines.split("|").map(line=>({side:line[0],points:line.slice(1).split(" ").map(point)})):[];
  const labels=names.split(" ").map(name=>({name,xy:point(name)}));
  const points=[...labels.map(l=>l.xy),...routes.flatMap(r=>r.points)];
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  const anchor=i<5?"imjin":i===5?"hansan":i<10?"pyongyang-recovery":i<12?"myeongnyang":"noryang";
  return {date,title,summary,detail,tactic,focus,labels,routes,anchor,year:Number(date.slice(0,4)),
    x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};
});
export type Battle=typeof battles[number];
export function battleView(b:Battle,width:number,height:number){
  const ratio=width/height;
  const w=Math.min(1580,Math.max(168,b.w*1.65,b.h*ratio*1.68));
  const h=w/ratio;
  return {x:b.x+b.w/2-w*.48,y:b.y+b.h/2-h*.5,width:w,height:h};
}

export function CampaignLayer({battle,unit,phase,frame}:{battle:Battle;unit:number;phase:number;frame:{x:number;y:number}}){
  const boxes:number[][]=[];
  const markers=battle.labels;
  const fx=frame.x+unit*84,fy=frame.y+unit*84;
  const wing=battle.tactic==="학익진", narrow=battle.tactic==="울돌목";
  return <g pointerEvents="none">
    {battle.routes.map(({side,points},i)=>{
      const color=sides[side],d="M"+points.map(p=>p.join(",")).join("L");
      const offset=battle.routes.length>1?(i===0?-4:4)*unit:0;
      return <g key={i} transform={`translate(${offset} 0)`}>
        <path d={d} fill="none" stroke="#fff6db" strokeWidth={unit*7} strokeLinejoin="round"/>
        <path pathLength="1" className={css.route} d={d} fill="none" stroke={color} strokeWidth={unit*4.5} strokeLinejoin="round"/>
        <g>
          <path d="M-9 -7L9 0L-9 7L-5 0Z" transform={`scale(${unit})`} fill={color} stroke="#fff2cb" strokeWidth="1"/>
          <animateMotion dur="2.4s" path={d} rotate="auto" repeatCount="indefinite"/>
        </g>
      </g>
    })}
    {battle.tactic&&<g transform={`translate(${fx} ${fy}) scale(${unit})`}>

      <g>
      <circle r="71" fill="#123441" stroke="#ffe5a1" strokeWidth="2"/>
      <text y="-46" fill="#ffe5a1" textAnchor="middle" fontSize="11" fontWeight="bold">{battle.tactic} · 개략도</text>
      {narrow&&<path d="M-56 -31L-21 0L-51 36ZM56 -31L21 0L51 36Z" fill="#85966b"/>}
      {[-2,-1,0,1,2].map(i=><path key={i} className={css.ship}
        style={{transform:`translate(${i*(narrow?8:23)}px,${(wing&&phase?33-i*i*9:narrow?39+Math.abs(i)*2:39-Math.abs(i)*7)-phase*8}px) rotate(${phase?-i*17:0}deg)`}}
        d="M-5 7L-4 -3L0 -9L4 -3L5 7Z" fill="#00757b" stroke="white"/>)}
      {[-1,0,1].map(i=><path key={i+9} className={css.ship}
        style={{transform:`translate(${i*13}px,${phase===1?-5:-25}px) rotate(${phase===2?180:0}deg)`,opacity:phase===2?.4:1}}
        d="M-5 -7L-4 3L0 9L4 3L5 -7Z" fill="#cd392c" stroke="white"/>)}
      {phase===2&&<path d="M-19 8L-10 -15M19 8L10 -15" stroke="#ffc557" strokeWidth="2" strokeDasharray="4 3"/>}
      </g>
    </g>}
    {markers.map(({name,xy:[x,y]})=>{
      const main=name===battle.focus;
      const w=8*name.length+5;
      const [dx,dy]=[...(battle.tactic?[[-w-25,0],[w+25,0]]:[]),[0,-30],[0,32],[w+18,0],[-w-18,0],[w+18,32],[-w-18,-32],[0,-58]].find(([a,b])=>{
        const u=x/unit+a,v=y/unit+b;
        return !markers.some(m=>Math.abs(m.xy[0]/unit-u)<w+12&&Math.abs(m.xy[1]/unit-v)<23)&&
          !boxes.some(([bx,by,bw])=>Math.abs(u-bx)<w+bw&&Math.abs(v-by)<23);
      })??[0,32];
      boxes.push([x/unit+dx,y/unit+dy,w]);
      return <g key={name} transform={`translate(${x} ${y}) scale(${unit})`}>
        <path d={`M0 0L${dx} ${dy}`} stroke="#443c2b" strokeWidth="1"/>
        {main?<StrategyToken x={0} y={0} size={1} color="#f8ce70" active kind={battle.tactic||["옥포","칠천량"].includes(name)?"해전":name==="의령"?"의병":"전쟁·외교"}/>:<circle r="5" fill="#27483e" stroke="#ffedbd" strokeWidth="2"/>}
        <text x={dx} y={dy+5} textAnchor="middle" fontSize="15" fontWeight="900" paintOrder="stroke" stroke={main?"#163934":"#fff2d3"} strokeWidth="4" fill={main?"#ffe19b":"#213d35"}>{name}</text>
      </g>
    })}
  </g>;
}

type PhaseProps={phase:number;setPhase:(n:number)=>void};
export function CampaignTime({index,move,exit,phase,setPhase}:PhaseProps&{index:number;move:(n:number)=>void;exit:()=>void}){
  const [play,setPlay]=useState(false);
  useEffect(()=>{
    if(!play)return;
    if(battles[index].tactic&&phase<2){
      const step=setTimeout(()=>setPhase(phase+1),2400);
      return ()=>clearTimeout(step);
    }
    if(index===battles.length-1){setPlay(false);return}
    const timeout=setTimeout(()=>move(index+1),6500);
    return ()=>clearTimeout(timeout);
  },[play,index,move,phase,setPhase]);
  function jump(n:number){setPlay(false);move(n)}
  return <section className={css.time} aria-label="임진왜란 전황 연대표">
    <div className={css.row}>
      <strong>임진왜란 전황</strong>
      <button onClick={()=>{if(!play&&index===battles.length-1&&phase===2)move(0);setPlay(!play)}}>{play?"Ⅱ 정지":"▶ 자동"}</button>
      <button onClick={exit}>일반 연대표</button>
    </div>
    <div className={css.row}>
      <button aria-label="이전 전황" disabled={!index} onClick={()=>jump(index-1)}>‹</button>
      <select aria-label="임진왜란 전투 선택" value={index} onChange={e=>jump(Number(e.target.value))}>
        {battles.map((b,i)=><option key={b.title} value={i}>{b.date} · {b.title}</option>)}
      </select>
      <span>{index+1}/{battles.length}</span>
      <button aria-label="다음 전황" disabled={index===battles.length-1} onClick={()=>jump(index+1)}>›</button>
    </div>
    <input type="range" min="0" max={battles.length-1} step="1" value={index} aria-label="전황 시점" aria-valuetext={battles[index].date+" "+battles[index].title} onChange={e=>jump(Number(e.target.value))}/>
    <div className={css.ticks}>{battles.map((b,i)=><button key={i} onClick={()=>jump(i)} aria-current={index===i?"step":undefined}>{["부산진","충주","피란","의병","옥포","한산도","진주","평양","행주","강화 교섭","재침","명량","노량"][i]}</button>)}</div>
    {battles[index].tactic&&<div className={css.mobilePhase}>{phases[battles[index].tactic].map((p,n)=><button key={p} aria-pressed={phase===n} onClick={()=>{setPlay(false);setPhase(n)}}>{n+1}. {p}</button>)}</div>}
  </section>;
}

const phases:Record<string,string[]>={
  "학익진":["견내량에서 유인","좌우로 날개 전개","포격과 격파"],
  "울돌목":["해협 입구 방어","좁은 수로로 진입","물살을 이용한 반격"],
  "연합 함대":["일본 구원군 접근","조명 수군 협공","일본 함대 퇴각"]
};
function Tactics({mode,phase:step,setPhase:setStep}:PhaseProps&{mode:string}){
  const explanations:Record<string,string[]>={
    "학익진":["일부 함선이 먼저 접근한 뒤 물러나 일본 함대를 넓은 바다로 끌어냈다.","조선 함대의 좌우 날개가 벌어지면서 추격하던 일본군을 에워쌌다.","여러 방향에서 포를 쏘아 적 함대가 가까이 붙기 전에 격파했다."],
    "울돌목":["이순신은 많은 적선이 동시에 접근하기 어려운 좁은 해협에 자리를 잡았다.","물살이 거센 좁은 길목에서 앞선 일본 함선부터 상대했다.","조선 수군이 반격하자 일본 함대는 물러났다. 서해로 이어지는 뱃길을 지켰다."],
    "연합 함대":["순천에 고립된 고니시 부대를 구하려고 일본 함대가 노량으로 접근했다.","이순신과 진린의 함대가 일본군의 길목을 막고 공격했다.","일본군이 물러나는 과정에서 이순신이 전사했다. 연합 수군은 전투를 이어갔다."]
  };
  return <div className={css.tactic}>

    <div>{phases[mode].map((p,i)=><button key={i} aria-pressed={step===i} onClick={()=>setStep(i)}>{i+1}단계</button>)}</div>
    <b>{phases[mode][step]}</b>
    <p className={css.explain}>{explanations[mode][step]}</p>
    <small>청록 · {mode==="연합 함대"?"조명 수군":"조선 수군"}　주홍 · 일본군　배치 개략도</small>
  </div>
}
export function CampaignDetail({battle:b,phase,setPhase,film=false}:PhaseProps&{battle:Battle;film?:boolean}){
  return <aside className={css.detail} aria-label="전황 해설">
    <small>{b.date} · {b.focus} · 음력</small>
    <h2>{b.title}</h2>
    {b.tactic&&!film&&<Tactics key={b.title} mode={b.tactic} phase={phase} setPhase={setPhase}/>}
    <p>{b.detail}</p>
    <small>주홍 · 일본군　{film?"파랑":"청록"} · 조선·명군　노랑 · 피란길<br/>{film?"군단 표식과 점선은 주요 이동 방향을 나타냅니다.":"화살표는 주요 이동 방향을 나타냅니다."}</small>
    <a href="/imjin/war.html">내레이션과 함께 90초로 보기 ↗</a>
  </aside>
}
