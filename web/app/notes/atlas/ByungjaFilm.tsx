"use client";

import {useEffect,useRef,useState} from "react";
import {drawCampaign,loadTerrain} from "./byungja-map";
import {stages} from "./byungja-stages";
import css from "./campaign-film.module.css";
import atlas from "./atlas.module.css";

const history="https://contents.history.go.kr/front/kc/printViewPopup.do?levelId=kc_i302800";
const encyclopedia="https://encykorea.aks.ac.kr/Article/E0023151";
const duration=9600;
const transition=3100;

export default function ByungjaFilm({index,move,exit}:{index:number;move:(n:number)=>void;exit:()=>void}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [terrain,setTerrain]=useState<Awaited<ReturnType<typeof loadTerrain>>>();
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
    setManual(true);
    setPlaying(false);setSingle(false);setPrevious(index);
    seek(n===index||wide?0:-transition);
    move(n);
  }
  useEffect(()=>{
    let active=true;
    loadTerrain().then(value=>{if(active)setTerrain(value);}).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[retry]);
  const moving=clock<0;
  useEffect(()=>{
    if(!terrain||(!playing&&!(moving&&manual)))return;
    let frame:number;
    let start=performance.now();
    const tick=(now:number)=>{
      const delta=Math.min(100,now-start)*speed;
      start=now;
      const value=Math.min(duration,elapsed.current+delta);
      if(value>=duration&&playing&&!single&&!last){
        setPrevious(index);
        seek(wide?0:-transition);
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
  },[index,speed,playing,single,last,terrain,wide,moving,manual]);
  useEffect(()=>{
    const el=canvas.current;
    if(!terrain||!el)return;
    const observer=new ResizeObserver(()=>resize(n=>n+1));
    observer.observe(el);
    return ()=>observer.disconnect();
  },[terrain]);
  useEffect(()=>{
    if(terrain&&canvas.current)drawCampaign(canvas.current,terrain,index,t,previous,travel,wide);
  },[terrain,index,t,previous,travel,wide,revision]);
  function toggle(){
    setManual(false);
    if(playing){setPlaying(false);return;}
    if(clock>=duration){
      if(last&&!single){setPrevious(0);move(0);}
      seek(0);setSingle(false);
    }
    setPlaying(true);
  }
  return <>
    <section className={css.film} aria-label="병자호란 전황 애니메이션">
      <header className={css.header}>
        <div><small>1636 — 1637</small><h2>병자호란</h2></div>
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
        <div className={css.sceneTop} style={{paddingRight:12}}>
          <span className={css.date}>{stage.date} <small>음력</small></span>
          <div className={css.sides}><span><i style={{background:"#185e9b"}}/>조선군</span><span><i style={{background:"#ae3929"}}/>청군</span><span><i style={{background:"#b57a12"}}/>왕실</span></div>
        </div>
        <div className={css.battlePhase}>
          <strong>{moving?stage.place+" 방면으로 이동 중":stage.phases[phase]}</strong>
          <div className={css.phaseSteps}>{stage.phases.map((label,i)=><button key={label} title={label} aria-pressed={!moving&&phase===i} onClick={()=>{setPlaying(false);setSingle(false);seek([0,.5,.94][i]*duration);}}>{i+1}</button>)}</div>
          <button disabled={!terrain} onClick={()=>{seek(0);setSingle(true);setPlaying(true);setWide(false);}}>↻ 장면 재생</button>
        </div>
        {error?<button onClick={()=>{setError(false);setRetry(retry+1);}}>지도 다시 불러오기</button>:<canvas ref={canvas} className={css.map} style={{width:"100%"}} aria-label={stage.title+" 전황도"}/>}
        <div className={css.caption}><span>{stage.place}</span><h3>{stage.title}</h3><p>{stage.summary}</p></div>
      </div>
      <div className={css.commanders}>
        {[stage.joseon,stage.qing].map(([name,role],i)=><article key={name} style={{borderLeftColor:i?"#ae3929":"#185e9b"}}><small>{i?"청":"조선"}</small><strong>{name}</strong><p>{role}</p></article>)}
      </div>
      <div className={css.controls}>
        <label className={css.select}><span>전황 선택</span><select value={index} onChange={e=>jump(Number(e.target.value))}>{stages.map((s,i)=><option key={s.title} value={i}>{s.date} · {s.title}</option>)}</select></label>
        <div className={css.disclaimer}>부대 배치와 이동 경로는 현대 지형 위에 표현한 학습용 개략도입니다. 표식은 부대의 움직임을 나타냅니다.</div>
      </div>
    </section>
    <aside className={atlas.detail} aria-label="병자호란 전황 해설">
      <div className={atlas.detailTop}><div className={atlas.yearLabel}><span>조선 후기 · 인조</span><strong>{stage.date}</strong></div></div>
      <div className={atlas.detailContent}>
        <div className={atlas.eventTitle}><h2>{stage.title}</h2></div>
        <p className={atlas.eventDescription}>{stage.detail}</p>
        <div className={atlas.keywordRow}>{["정묘호란 · 형제 관계","병자호란 · 군신 관계"].map(tag=><span key={tag}>{tag}</span>)}</div>
        <p className={atlas.eventDescription}>청의 원정군은 약 12만 명으로 전해집니다. 남한산성 안의 조선 수비군은 약 1만 3천 명이었습니다.</p>
        <a className={atlas.reference} href={history} target="_blank" rel="noreferrer">우리역사넷 · 병자호란 ↗</a>
        <a className={atlas.reference} href={encyclopedia} target="_blank" rel="noreferrer">한국민족문화대백과사전 · 병자호란 ↗</a>
        {index===3&&<a className={atlas.reference} href="https://encykorea.aks.ac.kr/Article/E0034115" target="_blank" rel="noreferrer">쌍령전투 ↗</a>}
      </div>
    </aside>
  </>;
}
