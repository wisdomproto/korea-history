"use client";

import {useEffect, useRef, useState} from "react";
import titles from "@/lib/atlas-note-titles.json";
import {formatHistoryYear} from "@/lib/history-events";
import {siteKinds,type SiteKind,type MapSite} from "@/lib/atlas-landmarks";
import {mountainRanges,watercourses} from "@/lib/study-regions";
import type {StudySource} from "@/lib/source-types";
import {useResource} from "../sources/useResource";
import styles from "./geography.module.css";

const noteTitles:Record<string,string>=titles;
type Point=[number,number];
type Box=[number,number,number,number];
type View={x:number;y:number;width:number;height:number};
const colors={"비석":"#614f82","사찰":"#9e482e","서원":"#1a6557","성곽·전적지":"#805016","궁궐·관아":"#9b2449","선사·생활":"#665438","고분·왕릉":"#405c30","교육·근현대":"#205988"};
const symbols={
  "성곽·전적지":"M-6 5V-5H-3V-2H-1V-5H1V-2H3V-5H6V5ZM-1 5V1H1V5",
  "궁궐·관아":"M-7 -2L0 -6 7 -2ZM-6 0H6M-5 0V5H5V0M0 0V5",
  "고분·왕릉":"M-7 4H7M-6 4Q-6 -5 0 -5Q6 -5 6 4",
  "선사·생활":"M-7 -2L-4 -5H5L7 -2ZM-3 -2L-5 5H-1V-2M2 -2V5H5L4 -2",
  "교육·근현대":"M-6 -5L0 -3 6 -5V4L0 6 -6 4ZM0 -3V6",
  비석:"M-6 6H6M-4 3H4V-4Q0 -9 -4 -4ZM0 -3V1",
  사찰:"M0 -7V-5M-6 -2L0 -5 6 -2ZM-7 2L0 -1 7 2ZM-4 2V6H4V2M0 3V6",
  서원:"M-7 -2L0 -6 7 -2ZM-5 -1V5M5 -1V5M-1 5V1H1V5M-7 6H7"
};
const levels:Record<string,number>={"압록강":0,"한강":0,"낙동강":0,"두만강":0,"태백산맥":0,"소백산맥":0,"대동강":0,"요하":0,"함경산맥":0,"낭림산맥":0,"금강":1,"영산강":1,"남한강":1,"북한강":1,"임진강":1,"섬진강":1,"청천강":1,"차령산맥":1,"노령산맥":1,"우수리강":1};
const lines=[...Object.entries(watercourses),...Object.entries(mountainRanges)].map(([name,d])=>({
  name,d,range:name in mountainRanges,level:levels[name]??2,
  points:d.split("M").slice(1).flatMap(segment=>segment.split("L").map(p=>p.split(",").map(Number) as Point))
})).sort((a,b)=>a.level-b.level);

interface Props {
  places:MapSite[]; view:View; unit:number; blocked:Box[];
  mountains:boolean; rivers:boolean; sites:boolean; onPick:(items:MapSite[])=>void;
}
export function Geography({places,view,unit,blocked,mountains,rivers,sites,onPick}:Props){
  const level=unit>1.8?0:unit>1?1:2;
  const compact=view.width/unit<500 && unit>1;
  const occupied=blocked.slice();
  function reserve(x:number,y:number,w:number,h:number){
    if(x-w<view.x || x+w>view.x+view.width || y-h<view.y || y+h>view.y+view.height ||
      occupied.some(([cx,cy,rx,ry])=>Math.abs(cx-x)<w+rx && Math.abs(cy-y)<h+ry))return false;
    occupied.push([x,y,w,h]);
    return true;
  }
  const groups:{x:number;y:number;items:MapSite[]}[]=[];
  if(sites) for(const site of places){
    const [x,y]=site.point;
    const close=groups.find(g=>Math.hypot(g.x-x,g.y-y)<unit*25);
    if(close) close.items.push(site);
    else groups.push({x,y,items:[site]});
  }
  const pins=groups.map(({items,x,y})=>{
    const [site]=items;
    const title=items.length>4?items[0].name+" 외 "+(items.length-1)+"곳":items.map(s=>s.name).join(" · ");
    const label=site.name;
    const radius=(label.length*6.5+5)*unit;
    const position=[[0,0],[23,0],[-23,0],[0,24],[0,-24],[23,20],[-23,20],[26,-22],[-26,-22]]
      .find(([dx,dy])=>reserve(x+dx*unit,y+dy*unit,12*unit,12*unit));
    if(!position)return null;
    const [dx,dy]=position, px=x+dx*unit, py=y+dy*unit;
    const side=!compact && level>0 && items.length===1 && [1,-1].find(sign=>reserve(px+sign*(14*unit+radius),py,radius,8*unit));
    const activate=()=>onPick(items);
    return <g key={site.ref} data-interactive="true" role="button" aria-label={title+" 사료 보기"} tabIndex={0}
      onClick={activate} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();activate()}}}
      transform={`translate(${px} ${py}) scale(${unit})`} className={styles.pin}>
      <title>{title}</title>
      {(dx!==0||dy!==0)&&<><path d={`M0 0L${-dx} ${-dy}`} stroke="#4c3927" strokeWidth="1.2"/><circle cx={-dx} cy={-dy} r="2.3" fill="#593926"/></>}
      <circle r="13" fill="transparent"/>
      <circle r="10" fill={items.length>1?"#344f56":colors[site.kind]} stroke="#fff5d9" strokeWidth="1.6"/>
      {items.length>1?<text textAnchor="middle" y="4" fill="white" fontWeight="900" fontSize="12">{items.length}</text>:
        <path d={symbols[site.kind]} fill="none" stroke="#fff8e6" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round"/>}
      {side&&<text x={side*13} y="4" textAnchor={side>0?"start":"end"} fontSize="13" fontWeight="800" paintOrder="stroke" stroke="#fff4da" strokeWidth="3" fill="#31291d">{label}</text>}
    </g>;
  });
  const visible=lines.filter(l=>l.range?mountains:rivers);
  const names=visible.map(({name,points,range,level:min})=>{
    if(level<min || (compact && min>0))return null;
    const size=level===0?12:13;
    const w=unit*(size*name.length/2+3);
    // Try points near the middle first, then follow the line as the map pans.
    const choices=points.filter(([x,y])=>x>view.x&&x<view.x+view.width&&y>view.y&&y<view.y+view.height);
    for(const offset of [-9,10,-17,18]){
     for(let i=0;i<choices.length;i++){
      const [x,y]=choices[Math.floor(choices.length/2)+(i%2?-(i+1)/2:i/2)];
        const cy=y+offset*unit;
        if(reserve(x,cy,w,unit*10))return <g key={name}>
          {Math.abs(offset)>12&&<line x1={x} y1={y} x2={x} y2={cy} stroke={range?"#794a21":"#24769d"} strokeWidth={unit} />}
          <text x={x} y={cy} dominantBaseline="central" textAnchor="middle"
          fill={range?"#70401a":"#094e7a"} stroke={range?"#fff1cf":"#e5f8ff"} strokeWidth={unit*3.5}
          paintOrder="stroke" fontSize={size*unit} fontWeight="800">{name}</text></g>;
      }
    }
    return null;
  });
  return <>
    <g pointerEvents="none" strokeLinejoin="round" strokeLinecap="round">
      {visible.filter(l=>l.level<=level+1).map(({d,name,range})=><path key={name} d={d} fill="none"
        stroke={range?"#794a21":"#24769d"} opacity={range ? .62 : .84} strokeWidth={unit*(range?1.8:1.35)}
        strokeDasharray={range?`${unit*3} ${unit*4}`:undefined}/>)}
      {names}
    </g>
    {pins}
  </>;
}

function Illustration({image}:{image:NonNullable<MapSite["image"]>}){
  const [note,key,event]=image;
  const {data,wait}=useResource<StudySource[]>("/api/study/sources?note="+note+(event?"&event="+event:""));
  const item=data?.find(i=>i.key===key);
  if(!data)return wait;
  if(!item)return null;
  return <figure>
    <img src={item.src} alt={item.title}/>
    <figcaption>{key==="s5-04-1"?"백두산 정계비 사진과 간도 지도":item.title} · {item.questionId?item.caption:item.kind==="note"?"요약노트 참고 이미지":"관련 사료"}
      {item.photo&&<> · <a href={item.photo.source} target="_blank" rel="noreferrer">{item.photo.credit}</a> · <a href={item.photo.licenseUrl} target="_blank" rel="noreferrer">{item.photo.license}</a></>}
    </figcaption>
  </figure>;
}

type Photo=MapSite["photos"][number];
function Photograph({photo}:{photo:Photo}){
  const [error,setError]=useState(false);
  return <figure>
    <a href={photo.url} target="_blank" rel="noreferrer">
      {error?"원본 사진 열기 ↗":<img src={photo.url} loading="lazy" referrerPolicy="no-referrer" onError={()=>setError(true)} alt={photo.title}/>}
    </a>
    <figcaption>{photo.title} · <a href={photo.source} target="_blank" rel="noreferrer">{photo.credit}</a> · {photo.licenseUrl?<a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>:photo.license}</figcaption>
  </figure>;
}

function ExamFigure({figure}: {figure:NonNullable<NonNullable<MapSite["evidence"]>["figure"]>}) {
  const [failed,setFailed]=useState(false);
  const {id,title,box,src}=figure;
  const [,,width,height]=box.split(" ").map(Number);
  const round=Math.floor(id/1000), number=id%1000;
  return <figure>
    {!failed&&<svg className={styles.examFigure} viewBox={box} role="img" aria-label={title}
      style={{width:`min(100%, ${32*width/height}dvh)`}}>
      <image href={src} width="430" height="1200" preserveAspectRatio="xMinYMin meet" onError={()=>setFailed(true)}/>
    </svg>}
    <figcaption>{title} · <a href={`/exam/${round}/${number}`} target="_blank" rel="noreferrer">한능검 {round}회 {number}번 원문 ↗</a></figcaption>
  </figure>;
}

const references:Record<string,[string,string]>={
  정효공주묘:["정효 공주 묘와 벽화","data/pdf/eh/eh_r0120_0010.pdf#page=9"],
  정혜공주묘:["정혜·정효 공주 묘 비교","mobile/eh/view.do?code=ganada&levelId=eh_r0120_0010"],
  백두산정계비:["백두산 정계비 사진","eh_kk/teach/notebook/data/22_d02.htm"],
  서전서숙:["서전서숙과 간도사진첩","mobile/kc/view.do?code=kc_age_40&levelId=kc_o401810"],
  명동학교:["윤동주의 명동소학교 졸업사진","mobile/eh/view.do?code=eh_age_40&levelId=eh_n0910_0010"],
  윤동주생가:["윤동주의 생애와 사진","mobile/eh/view.do?code=eh_age_40&levelId=eh_n0910_0010"],
  덕흥리벽화고분:["덕흥리 벽화고분 도판","front/nh/view.do?levelId=nh_008_0050_0020_0010"],
  오회분:["오회분 4호 묘 벽화","data/pdf/km/km_038.pdf#page=166"],
  백마산성:["의주 백마산성문 옛 사진","mobile/km/view.do?levelId=km_007_0070_0040_0040"],
  대성산성:["대성산성 성벽 사진","data/pdf/eh/eh_r0051_0010.pdf#page=8"],
  원산학사:["원산학사 설립 사료","front/hm/view.do?levelId=hm_140_0010"],
  흥왕사:["고려의 사원과 흥왕사","mobile/kc/view.do?levelId=kc_r200700"],
  국청사:["고려 불교와 사원","mobile/kc/view.do?levelId=kc_r200700"],
  안시성:["안시성 전투","front/ta/view.do?levelId=ta_p91r_0040_0020_0070"],
  요동성:["고구려 산성의 방어 체계","mobile/eh/view.do?code=ganada&levelId=eh_r0051_0010"]
};
function SiteDetail({site}:{site:MapSite}){
  const {evidence}=site;
  const reference=references[site.name];
  const [index,setIndex]=useState(0);
  return <article>
    <small style={{color:colors[site.kind]}}>{site.kind} · {site.place}</small>
    <h3>{site.name}</h3>
    <b>{site.date}</b>
    {site.info&&<p>{site.info}</p>}
    {site.photos.length>1&&<nav className={styles.photos} aria-label="사진 선택">{site.photos.map((p,i)=>
      <button key={p.url} aria-pressed={i===index} onClick={()=>setIndex(i)}>{p.title.split("_").pop()?.split(" (")[0]}</button>)}</nav>}
    {site.photos[index]&&<Photograph key={index} photo={site.photos[index]}/>}
    {site.image&&<Illustration image={site.image}/>}
    {evidence?.figure&&<ExamFigure key={evidence.figure.id} figure={evidence.figure}/>}
    {!site.photos.length&&!site.image&&<p>지도에 표시한 곳은 유적이 있던 지역의 대표 지점입니다. 정확한 위치는 확인이 필요합니다.</p>}
    {reference&&<p><a href={"https://contents.history.go.kr/"+reference[1]} target="_blank" rel="noreferrer">우리역사넷 · {reference[0]} ↗</a></p>}
    {site.article&&<a href={"https://encykorea.aks.ac.kr/Article/"+site.article} target="_blank" rel="noreferrer">한국민족문화대백과사전에서 보기 ↗</a>}
    {evidence&&<section className={styles.links}>
      {!!evidence.notes.length&&<><h4>관련 요약노트</h4>{evidence.notes.map(id=><a key={id} href={"/notes/"+id+"?view=summary"} target="_blank" rel="noreferrer">{noteTitles[id]??id} ↗</a>)}</>}
      {!!evidence.questions.length&&<><h4>기출에서 찾은 표현 · {evidence.questions.length}문항</h4>
        {evidence.questions.map(q=>{
          const round=Math.floor(q.id/1000),no=q.id%1000;
          const label=round+"회 "+no+"번 · "+[q.direct?"발문·지문":"",q.scan?"이미지 인식":"",q.choices.length?"선지 "+q.choices.join(", "):""].filter(Boolean).join(" / ");
          return round<40?<span key={q.id}>{label}</span>:<a key={q.id} href={`/exam/${round}/${no}`} target="_blank" rel="noreferrer">{label} ↗</a>
        })}</>}
    </section>}
  </article>;
}
interface DialogProps {
  items:MapSite[]; year:number; close:()=>void; focus:(site:MapSite)=>void;
  matchedOnly:boolean;setMatchedOnly:(value:boolean)=>void;
  category:SiteKind|null; changeCategory:(kind:SiteKind|null)=>void; catalog:boolean;
}
export function SiteDialog({items,year,close,focus,category,changeCategory,catalog,matchedOnly,setMatchedOnly}:DialogProps){
  const dialog=useRef<HTMLDialogElement>(null);
  const [query,setQuery]=useState("");

  const [selected,setSelected]=useState<MapSite|undefined>(!catalog&&items.length===1?items[0]:undefined);
  const list=catalog||items.length>1;
  const back=()=>{if(list&&selected)setSelected(undefined);else close()};
  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  const available=items.filter(s=>!matchedOnly||s.evidence);
  const filtered=available.filter(s=>(!catalog||!category||s.kind===category)&&
    [s.name,s.place,...s.aliases].some(t=>t.replace(/\s/g,"").includes(query.replace(/\s/g,""))));
  return <dialog ref={dialog} className={styles.dialog} aria-label="유적과 관련 사료" onCancel={e=>{e.preventDefault();back()}}
    onClick={e=>{if(e.target===dialog.current)close()}}>
    <div>
      <header>
        {list&&selected?<button onClick={back}>← 목록</button>:<strong>{formatHistoryYear(year)} · 유적과 사료</strong>}
        {selected&&<button onClick={()=>focus(selected)}>지도에서 보기</button>}
        <button type="button" onClick={close}>닫기 ✕</button>
      </header>
      {selected?<SiteDetail site={selected}/>:<div className={styles.catalog}>
        {catalog&&<nav aria-label="지도 유적 유형">
          <button aria-pressed={!category} onClick={()=>changeCategory(null)}>전체 {available.length}</button>
          {siteKinds.map(kind=>{
            const count=available.filter(s=>s.kind===kind).length;
            return <button key={kind} aria-pressed={category===kind} onClick={()=>changeCategory(kind)}><i style={{background:colors[kind]}}/>{kind} {count}</button>
          })}
        </nav>}
        <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="유적 이름·옛 이름·지역 검색" aria-label="유적 검색"/>
        <div className={styles.count}><b>{filtered.length}곳</b>{catalog&&<label><input type="checkbox" checked={matchedOnly} onChange={e=>setMatchedOnly(e.target.checked)}/> 노트·기출에 나온 곳만</label>}</div>
        {filtered.map(site=><button className={styles.row} key={site.ref} onClick={()=>{setSelected(site);dialog.current?.scrollTo(0,0)}}>
          <small style={{color:colors[site.kind]}}>{site.kind}</small><strong>{site.name}</strong>
          <span>{site.evidence?.figure?"기출 자료":site.photos.length||site.image?(site.photos.length+(site.image?1:0))+"점":"자료 링크"}  ›</span>
        </button>)}
        {!filtered.length&&<p>이 연도와 조건에 해당하는 유적이 없습니다.</p>}
      </div>}
    </div>
  </dialog>;
}
