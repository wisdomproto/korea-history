import {Fragment, useMemo, useState, useEffect, useRef} from "react";
import {createPortal} from "react-dom";
import type {StudySource} from "@/lib/source-types";
import {atlasPlace} from "@/lib/atlas-places";
import {mapProject,MAP_WIDTH,MAP_HEIGHT} from "@/lib/history-map";
import {heritageSources} from "@/lib/heritage-photos";
import {opening} from "./opening-paths";
import BoardSketch from "./BoardSketch";
import {scenes,type Scene} from "./board-scenes";
import css from "./sarim.module.css";

const ink="#243440", blue="#19618c", red="#b03947", green="#126a57", gold="#a15b16";
const pens=[blue,red,green,gold];
const overrides:Record<string,string[][]>={
 "s1-01":[["뗀석기","간석기","비파형 동검","세형 동검"]],
 "s1-02":[["부여","영고"],["고구려","동맹"],["동예","무천"]],
 "s1-04":[["평양 천도","한성 함락","웅진 천도","사비 천도"]],
 "s3-02":[["태종 · 세조","6조","왕"],["세종","6조","의정부","왕"]],
 "s3-16":[["이조 전랑 임명 갈등","동인·서인 분화"],["정철 처벌 논쟁","남인·북인 분화"],["회니시비","노론·소론 분화"]],
 "s5-03":[["고부 봉기","전주 화약","우금치 전투"],["갑오개혁","을미개혁"]],
 "s6-09":[["비타협적 민족주의","신간회"],["사회주의","신간회"]],
 "s3-08":[["부산진","탄금대","한양 함락"],["조선 수군","보급로 차단"]],
 "s3-07":[["성종","사림 등용"],["선조","사림 집권"],["숙종","서인 분화"]],
 "s2-11":[["김부식","삼국사기"],["일연","삼국유사"],["이승휴","제왕운기"]],
 "s3-17":[["인조의 계비","자의대비"],["효종의 왕비","인선왕후"]],
 "s5-01":[["프랑스","외규장각 약탈"],["미국","광성보 전투"],["일본","개항 요구"]],
 "s6-03":[["도쿄","유학생"],["천안","유관순"],["상하이","임시 정부"]],
 "s6-11":[["지린","의열단"],["난징","조선 민족 혁명당"],["한커우","조선 의용대"]],
 "s7-14":[["자주·평화·민족 대단결","7·4 공동 성명"],["화해·불가침·교류 협력","남북 기본 합의서"]],
};
function note(x:number,y:number,text:string,width:number,color=ink,size=25){
  const units=Array.from(text).reduce((s,c)=>s+(/\s/.test(c)?.38:/[0-9·.]/.test(c)?.6:1),0);
  return <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill={color} fontSize={Math.min(size,width/units)}>{text}</text>;
}
function arrow(d:string,color:string){
  return <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" markerEnd={`url(#pen-${color.slice(1)})`}/>;
}
function SummaryLine({id,dates}:{id:string;dates?:string[]}){
  const paths=overrides[id]??opening[id];
  const [a,b]=paths;
  const fork=paths.length===2&&a[0]===b[0];
  const merge=paths.length===2&&a.at(-1)===b.at(-1);
  function chain(words:string[],start:number,end:number,y:number,color:string){
    const w=(end-start)/words.length;
    return words.map((s,i)=>{
      const x=start+w*(i+.5);
      return <g key={i}>
        {i>0&&!dates&&arrow(`M${x-w/2-14} ${y}h28`,color)}
        {dates&&<>
          <path d={`M${x-w/2} 60h${w}`} stroke={ink} strokeWidth="2"/>
          <circle cx={x} cy={60} r="6" fill={i===words.length-1?red:color} stroke="#fffef9" strokeWidth="2"/>
          {note(x,31,dates[i],w-8,gold,24)}
        </>}
        {note(x,y,s,w-(dates?8:39),i===0?color:ink,paths.length===1?29:24)}
      </g>;
    });
  }
  if(dates)return <>{chain(a,130,1020,91,blue)}{arrow("M1010 60h17",ink)}</>;
  if(fork||merge)return <>
    <ellipse cx={fork?245:910} cy="61" rx="100" ry="26" fill="none" stroke={green} strokeWidth="2.4"/>
    {note(fork?245:910,61,fork?a[0]:a.at(-1)!,185,green,27)}
    {paths.map((p,k)=><g key={k}>
      {fork?arrow(`M347 61H375V${31+k*60}H413`,pens[k]):
        <path d={`M${a.length===2?568:720} ${31+k*60}H747Q764 ${31+k*60} 764 61`} stroke={pens[k]} strokeWidth="2.5" fill="none"/>}
      {fork?chain(p.slice(1),418,1032,31+60*k,pens[k]):chain(p.slice(0,-1),139,714,31+60*k,pens[k])}
    </g>)}
    {merge&&arrow("M764 61H804",green)}
  </>;
  if(paths.length>1&&paths.every(p=>p.length===2)){
    const w=900/paths.length;
    return paths.map(([q,r],i)=><g key={i} transform={`translate(${130+w*(i+.5)} 0)`}>
      {i>0&&<path d={`M${-w/2} 18v86`} stroke="#a9afa1" strokeDasharray="3 5"/>}
      {note(0,24,q,w-15,pens[i])}{arrow("M0 41v19",pens[i])}{note(0,86,r,w-10,ink,26)}
    </g>);
  }
  return <>{paths.map((p,i)=><Fragment key={i}>{chain(p,118,1035,paths.length===1?61:31+i*60,pens[i])}</Fragment>)}</>;
}

function Places({anchors}:{anchors:NonNullable<Scene[4]>}){
  const places=anchors.map(([key])=>atlasPlace(key));
  const world=places.some(p=>p.lon<118||p.lon>137||p.lat<30||p.lat>46.5);
  const points=places.map(p=>world?[p.lon+180,90-p.lat]:mapProject(p));
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const range=(v:number[])=>Math.max(...v)-Math.min(...v);
  const scale=Math.min(248/Math.max(world?19:440,range(xs)),232/Math.max(world?17:415,range(ys)));
  const width=(world?360:MAP_WIDTH)*scale,height=(world?180:MAP_HEIGHT)*scale;
  const left=Math.min(0,Math.max(302-width,151-(Math.min(...xs)+range(xs)/2)*scale));
  const top=Math.min(0,Math.max(284-height,142-(Math.min(...ys)+range(ys)/2)*scale));
  const pins:{x:number;y:number}[]=[];
  return <g transform="translate(14 82)">
    <svg width="302" height="284" overflow="hidden" role="img" aria-label={anchors.map(a=>a[1]).join(", ")}>
      <rect width="302" height="284" fill="#c4e0e9"/>
      <image href={world?"/history-map/locator-land.svg":"/history-map/east-asia-flat.webp"} x={left} y={top} width={width} height={height} preserveAspectRatio="none"/>
      <path d="M18 40V12l-6 13 6-5 6 5-6-13" fill={ink} stroke={ink}/>
      {points.map(([lon,lat],i)=>{
        const x=lon*scale+left,y=lat*scale+top;
        const dirs=[-1,1,-2,2,-3,3,0,4];
        const spots=[22,46,68].flatMap(r=>dirs.map(a=>({x:x+Math.cos(a*Math.PI/4)*r,y:y+Math.sin(a*Math.PI/4)*r})));
        const pos=spots.find(p=>p.x>17&&p.x<285&&p.y>17&&p.y<267&&(p.x>38||p.y>55)&&pins.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>32)&&points.every(([u,v])=>Math.hypot(p.x-u*scale-left,p.y-v*scale-top)>19))??{x,y};
        pins.push(pos);
        return <g key={i}>
          <path d={`M${x} ${y}L${pos.x} ${pos.y}`} stroke={pens[i]} strokeWidth="2"/>
          <circle cx={x} cy={y} r="4" fill={pens[i]} stroke="white"/>
          <circle cx={pos.x} cy={pos.y} r="14" fill={pens[i]} stroke="white" strokeWidth="2"/>
          {note(pos.x,pos.y,String(i+1),22,"white",21)}
        </g>;
      })}
    </svg>
    {anchors.map(([,name],i)=><g key={name}>
      <circle cx="15" cy={308+i*31} r="12" fill={pens[i]}/>
      {note(15,308+i*31,String(i+1),21,"white",19)}
      {note(161,308+i*31,name,260,pens[i],22)}
    </g>)}
  </g>;
}

export default function BoardScene({id,compact,insetOnly=false}:{id:string;compact:boolean;insetOnly?:boolean}){
  const [focus,sketch,caption,slug,anchors=[],dates]=scenes[id as keyof typeof scenes];
  const photo=useMemo(()=>slug?heritageSources(new Map([[id,{id,title:focus}]])).find(p=>p.key==="heritage-"+slug):undefined,[slug,id,focus]);
  const [show,open]=useState(false);
  const inset=anchors.length>0;
  const y=inset?390+31*anchors.length:100;
  const height=590-y;
  const title=photo?.title??caption;
  const content=<>
    {!insetOnly&&<g transform={compact?"scale(.385)":undefined}>
    {photo?<g transform="translate(7 8)"><BoardSketch kind={sketch}/></g>:note(64,60,dates?"연표":pathsLabel(id),94,gold,26)}
    <SummaryLine id={id} dates={dates}/>
    <path d="M15 121Q465 117 1025 122" stroke="#899686" fill="none" strokeDasharray="5 5" strokeWidth="1.5"/>
    </g>}
    <g transform={compact?"translate(36 49)":"translate(1044 0)"}>
      <path d="M0 15V625" stroke="#bfa878" strokeDasharray="5 6" strokeWidth="1.4"/>
      {note(165,36,focus,310,green,27)}
      <path d="M30 62Q160 56 301 63" stroke="#ce8632" strokeWidth="2" fill="none"/>
      {inset&&<Places anchors={anchors}/>}
      {photo?<g role="button" tabIndex={0} aria-label={title+" 확대"} className={css.artwork}
        onClick={()=>open(true)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(true)}}}>
        <image href={photo.src} x="17" y={y} width="298" height={height} preserveAspectRatio="xMidYMid meet"/>
        {note(165,613,title+" ↗",306,blue,22)}
      </g>:<>
        <g transform={`translate(165 ${y+height/2}) scale(${Math.min(2.2,height/100)}) translate(-60 -50)`}><BoardSketch kind={sketch}/></g>
        {note(165,613,caption,310,green,22)}
      </>}
    </g>
  </>;
  return <>
    {content}
    {show&&photo&&<PhotoDialog photo={photo} close={()=>open(false)}/>}
  </>;
}

function pathsLabel(id:string){return (overrides[id]??opening[id]).length>1?"비교":"흐름"}
const finds=["jeongok-handaxe","amsa-comb-pottery","bronze-dagger","slender-dagger"];
export function Finds({index}:{index:number}){
  const [show,open]=useState(false);
  const photo=useMemo(()=>heritageSources(new Map([["s1-01",{id:"s1-01",title:"선사 시대"}]])).find(p=>p.key==="heritage-"+finds[index]),[index]);
  if(!photo)return null;
  return <g className={css.artwork} role="button" tabIndex={0} aria-label={photo.title+" 확대"}
    onClick={()=>open(true)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(true)}}}>
    <image href={photo.src} x="-100" y="9" width="200" height="115" preserveAspectRatio="xMidYMid meet"/>
    {show&&<PhotoDialog photo={photo} close={()=>open(false)}/>}
  </g>;
}
function PhotoDialog({photo,close}:{photo:StudySource;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=dialog.current!;el.showModal();return ()=>el.close()},[]);
  const info=photo.photo;
  return createPortal(<dialog ref={dialog} aria-label={photo.title} className={css.sourceDialog} onCancel={close}
    onClick={e=>{if(e.target===dialog.current)close()}}>
    <div><button onClick={close}>닫기 ×</button><h3>{photo.title}</h3>
      <img src={photo.src} alt={photo.title}/>
      {info&&<><p>{info.detail}</p><a href={info.source} target="_blank" rel="noreferrer">{info.credit} · 원본</a> · <a href={info.licenseUrl} target="_blank" rel="noreferrer">{info.license}</a></>}
    </div>
  </dialog>,document.body);
}
