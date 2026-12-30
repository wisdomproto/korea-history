"use client";

import {useEffect,useRef,useState,useImperativeHandle,type Ref,type ReactNode} from "react";
import css from "./campaign-film.module.css";

export type PlayerProps={index:number;move:(n:number)=>void;exit:()=>void};
type Scene={title:string;place:string;date:string;summary:string;phases:string[]};
type Options<Terrain> = PlayerProps & {
  title:string; years:string; stages:Scene[]; legend?:ReactNode; lunar?:boolean;
  children?:ReactNode; duration?:number; transition?:number;
  jumpRef?:Ref<(index:number)=>void>;
  paused?:boolean;
  scoreboard?:(progress:number,travel:number,previous:number)=>ReactNode;
  transitionInOverview?:boolean|"includeSteps";
  loadTerrain:()=>Promise<Terrain>;
  drawCampaign:(el:HTMLCanvasElement,terrain:Terrain,index:number,t:number,previous:number,travel:number,wide:boolean,previousT:number)=>void;
  mapKey?:ReactNode|((progress:number)=>ReactNode);
};

export default function MapPlayer<Terrain>({index,move,exit,title,years,stages,legend,lunar,children,
  loadTerrain,drawCampaign,jumpRef,paused,scoreboard,mapKey,duration=9600,transition=3100,transitionInOverview=false}:Options<Terrain>){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [terrain,setTerrain]=useState<Terrain>();
  const [error,setError]=useState(false);
  const [retry,setRetry]=useState(0);
  const [speed,setSpeed]=useState(1);
  const [wide,setWide]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [manual,setManual]=useState(false);
  const [revision,resize]=useState(0);
  const [single,setSingle]=useState(false);
  const [clock,setClock]=useState(0);
  const [previous,setPrevious]=useState(index);
  const previousT=useRef(1);
  const next=useRef(move);
  useEffect(()=>{next.current=move;},[move]);
  const stage=stages[index];
  const t=Math.max(0,clock/duration);
  const travel=Math.min(1,1+clock/transition);
  const phase=t<.32?0:t<.68?1:2;
  const last=index===stages.length-1;
  const elapsed=useRef(0);
  function seek(ms:number){
    elapsed.current=ms;
    setClock(ms);
  }
  function jump(n:number){
    previousT.current=t;
    setManual(true);
    setPlaying(false);setSingle(false);setPrevious(index);
    const stepInOverview=transitionInOverview==="includeSteps"&&n===index+1;
    seek(n===index||(wide&&!stepInOverview)?0:-transition);
    move(n);
  }
  useImperativeHandle(jumpRef,()=>jump);
  useEffect(()=>{
    let active=true;
    loadTerrain().then(value=>{if(active)setTerrain(value);}).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[retry,loadTerrain]);
  const moving=clock<0;
  // The clock can reset before the URL-driven scene index reaches this component.
  // Keep the finished tally on screen until the next scene owns the transition.
  const leaving=playing&&moving&&previous===index;
  useEffect(()=>{
    if(paused||!terrain||(!playing&&!(moving&&manual)))return;
    let frame:number;
    let start=performance.now();
    const tick=(now:number)=>{
      const delta=Math.min(100,now-start)*speed;
      start=now;
      const value=Math.min(duration,elapsed.current+delta);
      if(value>=duration&&playing&&!single&&!last){
        previousT.current=1;
        setPrevious(index);
        seek(wide&&!transitionInOverview?0:-transition);
        next.current(index+1);
        return;
      }
      if(value>=duration){seek(duration);setPlaying(false);return;}
      if(!playing&&value>=0){seek(0);return;}
      seek(value);
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[index,speed,playing,single,last,terrain,wide,moving,manual,paused,transitionInOverview]);
  useEffect(()=>{
    const el=canvas.current;
    if(!terrain||!el)return;
    const observer=new ResizeObserver(()=>resize(n=>n+1));
    observer.observe(el);
    return ()=>observer.disconnect();
  },[terrain]);
  useEffect(()=>{
    if(terrain&&canvas.current)drawCampaign(canvas.current,terrain,index,leaving?1:t,previous,leaving?1:travel,wide,previousT.current);
  },[terrain,index,t,previous,travel,wide,revision,drawCampaign,leaving]);
  function toggle(){
    setManual(false);
    if(playing){setPlaying(false);return;}
    if(clock>=duration){
      if(last){setPrevious(0);move(0);}
      seek(0);setSingle(false);
    }
    setPlaying(true);
  }
  return <>
    <section className={css.film} aria-label={title+" 전황 애니메이션"}>
      <header className={css.header}>
        <div><small>{years}</small><h2>{title}</h2></div>
        <div className={css.actions}><button onClick={()=>setWide(!wide)}>{wide?"지역 전황":"전체 전황"}</button><button onClick={exit}>연대표</button></div>
      </header>
      <div className={css.transport}>
        <div className={css.buttons}>
          <button aria-label="이전 전황" disabled={!index} onClick={()=>jump(index-1)}>‹</button>
          <button className={css.play} disabled={!terrain} onClick={toggle}>{playing?"Ⅱ 일시정지":last&&clock>=duration?"↻ 다시 재생":"▶ 전황 재생"}</button>
          <button aria-label="다음 전황" disabled={last} onClick={()=>jump(index+1)}>›</button>
          <select aria-label="재생 속도" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[.5,1,2].map(n=><option key={n} value={n}>{n}×</option>)}</select>
        </div>
        <div className={css.progress}><input type="range" min={0} max={stages.length-1} value={index} aria-label="전황 시점" aria-valuetext={stage.title} onChange={e=>jump(Number(e.target.value))}/><span>{index+1} / {stages.length}</span></div>
      </div>
      <div className={css.scene}>
        {(!scoreboard||legend)&&<div className={css.sceneTop} style={{paddingRight:12}}>
          <span className={css.date}>{stage.date} {lunar&&<small>음력</small>}</span>
          <div className={css.sides}>{legend}</div>
        </div>}
        <div className={css.battlePhase}>
          <strong>{moving?stage.place+" 방면으로 이동 중":stage.phases[phase]}</strong>
          <div className={css.phaseSteps}>{stage.phases.map((label,i)=><button key={label} title={label} aria-label={label} aria-pressed={!moving&&phase===i} onClick={()=>{setPlaying(false);setSingle(false);seek([0,.5,.94][i]*duration);}}>{i+1}</button>)}</div>
          <button disabled={!terrain} onClick={()=>{seek(0);setManual(false);setSingle(true);setPlaying(true);setWide(false);}}>↻ 장면 재생</button>
        </div>
        <div className={scoreboard?css.liveMap:undefined}>
        {error?<button onClick={()=>{setError(false);setRetry(retry+1);}}>지도 다시 불러오기</button>:<canvas ref={canvas} className={css.map} style={{width:"100%"}} aria-label={stage.title+" 전황도"}/>}
        {!error&&scoreboard?.(leaving?1:t,leaving?1:travel,previous)}
        </div>
        {typeof mapKey==="function"?mapKey(leaving?1:t):mapKey}
        <div className={css.caption}><span>{stage.place}</span><h3>{stage.title}</h3><p>{stage.summary}</p></div>
      </div>
      {children}
      <div className={css.controls}>
        <label className={css.select}><span>전황 선택</span><select value={index} onChange={e=>jump(Number(e.target.value))}>{stages.map((s,i)=><option key={s.title} value={i}>{s.date} · {s.title}</option>)}</select></label>
        <div className={css.disclaimer}>부대 배치와 이동 경로는 현대 지형 위에 표현한 학습용 개략도입니다. 표식은 부대의 움직임을 나타냅니다.</div>
      </div>
    </section>
  </>;
}
