import type {ReactNode} from "react";
import type {Page,Piece} from "./board-pages";
import {divide,words} from "./diagram-plan";
import {evidence} from "./board-evidence";
import s from "./pagoda-study.module.css";

const eras:Record<string,[string,string[]]>={
  "백제":["나무 처마를 닮은 지붕돌",["익산 미륵사지 석탑","정림사지 오층 석탑"]],
  "신라 초기":["벽돌처럼 다듬은 돌",["분황사 모전석탑"]],
  "통일신라":["같은 절, 다른 두 탑",["불국사 석가탑","불국사 다보탑"]],
  "고려":["다양해진 층수와 평면",["평창 월정사 8각9층석탑","경천사지 10층석탑"]],
  "조선":["고려의 대리석 탑을 계승",["원각사지 십층 석탑"]],
};
const captions:Record<string,string>={
  "익산 미륵사지 석탑":"미륵사지","정림사지 오층 석탑":"정림사지","분황사 모전석탑":"분황사",
  "불국사 석가탑":"석가탑","불국사 다보탑":"다보탑","평창 월정사 8각9층석탑":"월정사",
  "경천사지 10층석탑":"경천사지","원각사지 십층 석탑":"원각사지",
};
type Props={pages:Page[];visible:Page["rows"];quiz:boolean;ink:(cell:Piece[])=>ReactNode;token:(piece:Piece,key:number)=>ReactNode};

export function PagodaTimeline({pages,visible,quiz,ink,token}:Props){
  const pictures=new Map(evidence("s1-12").map(p=>[p.name,p.src]));
  for(const piece of pages.flatMap(p=>p.rows.flat(2)))if(piece.image)pictures.set(piece.text,piece.image);
  return <div className={s.timeline}>
    {visible.map(([era,body],i)=>{
      const [heading,photos]=eras[words(era)]??["",[]];
      return <div key={i} className={s.era} data-step={i+1}>
        <div className={s.period}>{ink(era)}</div>
        <div className={s.description}>
          {!quiz&&<b>{heading}</b>}
          <div>{ink(body)}</div>
        </div>
        <div className={s.photos}>
          {photos.map((name,k)=>{
            const image=pictures.get(name);
            return image&&<figure key={name}>{token({text:name,image},k)}
              <figcaption>{captions[name]}</figcaption></figure>;
          })}
        </div>
      </div>;
    })}
  </div>;
}

export function PagodaPairs({visible,ink}:Pick<Props,"visible"|"ink">){
  return <div className={s.pairs}>{visible.map(([cell],i)=>{
    const parts=divide(cell,/\s+\/\s+|\s+→\s+/);
    return <div key={i} className={s.pair} data-step={i+1}>
      {parts.map((part,j)=>{
        const [term,...rest]=divide(part.map(p=>({...p,text:p.text.replace(/^⚡\s*/,"")})),/\s*=\s*/);
        return <div key={j}><b>{ink(term)}</b> {rest.map((pieces,k)=><span key={k}>{ink(pieces)}</span>)}</div>;
      })}
    </div>;
  })}</div>;
}
