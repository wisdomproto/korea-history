"use client";

import {useRef,useState} from "react";
import Image from "next/image";
import {heritageSources} from "@/lib/heritage-photos";
import {stages} from "./korean-war-stages";
import {drawCampaign,loadTerrain} from "./korean-war-map";
import MapPlayer,{type PlayerProps} from "./MapPlayer";
import {WarNumbers,WarTotals} from "./WarNumbers";
import css from "./campaign-film.module.css";
import atlas from "./atlas.module.css";

const records=heritageSources(new Map([["s7-06",{id:"s7-06",title:"6·25 전쟁"}]]));
const links=["E0042143","E0013458","E0042143","E0057013","E0047221","E0047221","E0047221","E0065859"];
function Photo({slug,onOpen}:{slug:string;onOpen:(open:boolean)=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const card=records.find(r=>r.key==="heritage-"+slug);
  if(!card?.photo)return null;
  return <>
    <button className={atlas.reference} onClick={()=>{dialog.current?.showModal();onOpen(true);}}>기록 사진 · {card.title} ↗</button>
    <dialog ref={dialog} onClose={()=>onOpen(false)} aria-label={card.title} style={{margin:"auto",padding:16,borderRadius:14,maxWidth:"94vw",maxHeight:"90dvh",width:680}}>
      <button style={{float:"right",padding:6}} onClick={()=>dialog.current?.close()}>닫기 ×</button>
      <h3 style={{fontWeight:800,padding:6}}>{card.title}</h3>
      <Image src={card.src} width={680} height={450} unoptimized alt={card.caption} style={{width:"100%",height:"auto",maxHeight:"63dvh",objectFit:"contain"}}/>
      <p>{card.photo.detail}</p>
      <a className={atlas.reference} href={card.photo.source} target="_blank" rel="noreferrer">{card.photo.credit} ↗</a>{" · "}
      <a className={atlas.reference} href={card.photo.licenseUrl} target="_blank" rel="noreferrer">{card.photo.license}</a>
    </dialog>
  </>;
}

export default function KoreanWarFilm(props:PlayerProps){
  const jump=useRef<(n:number)=>void>(null);
  const [photoOpen,setPhotoOpen]=useState(false);
  const {index}=props,stage=stages[index];
  return <>
    <MapPlayer {...props} paused={photoOpen} jumpRef={jump} title="6·25 전쟁" years="1950 — 1953" stages={stages} duration={7300} transition={1800}
      loadTerrain={loadTerrain} drawCampaign={drawCampaign}
      scoreboard={progress=><WarNumbers index={index} progress={progress}/>}
      legend={<><span><i style={{background:"#175ba2"}}/>{index===0?"국군":"국군·유엔군"}</span><span><i style={{background:"#a53128"}}/>북한군</span>{index>=4&&<span><i style={{background:"#df8036"}}/>중국군</span>}</>}>
      <div className={css.commanders}>
        <article style={{borderLeftColor:"#185e9b"}}><small>주요 인물</small><strong>{stage.person}</strong><p>{stage.role}</p></article>
        <article style={{borderLeftColor:"#ab7129"}}><small>시험 포인트</small><strong>{stage.key}</strong></article>
      </div>
    </MapPlayer>
    <aside className={atlas.detail} aria-label="6·25 전쟁 해설">
      <div className={atlas.detailTop}><div className={atlas.yearLabel}><span>현대 · 6·25 전쟁</span><strong>{stage.date}</strong></div></div>
      <div className={atlas.detailContent} style={{maxHeight:"none"}}>
        <div className={atlas.eventTitle}><h2>{stage.title}</h2></div>
        <p className={atlas.eventDescription}>{stage.detail}</p>
        <WarTotals/>
        {index===4&&<Photo slug="chosin" onOpen={setPhotoOpen}/>}
        {stage.photo&&<Photo slug={stage.photo} onOpen={setPhotoOpen}/>}
        <nav aria-label="전황 순서" style={{display:"grid",gap:4,margin:"12px 0 18px"}}>
          {stages.map((s,i)=><button key={s.title} aria-current={index===i?"step":undefined} onClick={()=>jump.current?.(i)}
            style={{display:"flex",gap:10,textAlign:"left",padding:"9px 12px",borderRadius:7,fontWeight:700,fontSize:14,background:index===i?"#1b4055":"#edeedf",color:index===i?"white":"#244651"}}>
            <span style={{opacity:.75}}>0{i+1}</span>{s.title}
          </button>)}
        </nav>
        <p className={atlas.eventDescription}>색은 각 진영의 대략적인 전선 범위를 나타냅니다. 고립된 부대와 후방의 교전 지역은 생략했습니다. 점선은 전쟁 전 38선입니다.</p>
        <a className={atlas.reference} href={"https://encykorea.aks.ac.kr/Article/"+links[index]} target="_blank" rel="noreferrer">한국민족문화대백과사전 · 상세 해설 ↗</a><br/>
        <a className={atlas.reference} href="https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/" target="_blank" rel="noreferrer">해안선 · Natural Earth ↗</a>
      </div>
    </aside>
  </>;
}
