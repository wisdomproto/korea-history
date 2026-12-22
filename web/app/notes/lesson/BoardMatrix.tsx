import type {ReactNode} from "react";
import type {Page,Piece} from "./board-pages";
import {words} from "./diagram-plan";
import s from "./board-matrix.module.css";

// Allocate by actual column content. A paragraph must not be squeezed
// into the narrow date/label slot merely because it comes second.
export function columnsFor(page:Page){
  const weights=page.columns.map((label,i)=>{
    const lengths=page.rows.map(r=>words(r[i]??[]).length);
    const typical=lengths.reduce((a,b)=>a+b,0)/lengths.length;
    const density=Math.max(typical,Math.max(...lengths)*.52);
    const date=/^(연도|시기|시대|연대|차수|순번|날짜|재위|연호|일시|기간|왕)$/.test(label);
    return Math.max(date?1.1:1.35,Math.min(4.7,Math.sqrt(density/4.2)),Math.min(2,label.length/6));
  });
  return weights.map(w=>"minmax(0,"+w.toFixed(2)+"fr)").join(" ");
}

function Tomb({name}:{name:string}){
  const style=/돌무지덧널|적석목곽/.test(name)?"wood":/돌무지무덤|적석총/.test(name)?"step":
    /벽돌|전축/.test(name)?"brick":/굴식|돌방/.test(name)?"room":undefined;
  if(!style)return null;
  return <svg className={s.tomb} viewBox="0 0 132 54" aria-label={name+" 구조 개념도"} role="img"
    fill="none" stroke="#365452" strokeWidth="1.7" strokeLinejoin="round">
    <path d="M3 48H129"/>
    {style==="step"?<g fill="#f5e4c2">{[0,1,2,3,4].map(i=><rect key={i} x={10+i*10} y={40-i*8} width={112-i*20} height="8"/>)}</g>:<>
      <path d="M9 47Q24 -8 76 9Q100 15 113 47" fill="#e4efda"/>
      {style==="wood"?<>
        <path d="M15 47L22 36L34 26L52 20L72 22L89 32L102 47Z" fill="#e1dad1"/>
        <path d="M26 36h61M39 26v7m11-11v5m17-6v6m9 1v7m-46 2v9m56-7v8"/>
        <rect x="39" y="33" width="39" height="15" fill="#f9dfae"/><path d="M45 46v-8h27v8"/>
      </>:<>
        <path d="M36 48V32Q55 7 76 32V38H124V48" strokeWidth="4" stroke={style==="brick"?"#b36346":"#476563"} fill="#fff"/>
        <path d="M44 46v-9h23v9M126 43H87l5-3m-5 3 5 3" stroke="#ad5130"/>
        {style==="brick"&&<path d="M32 38h7m-7 6h7m-1-18 5 5m6-11 2 6m12-6-2 6m13 0-5 5" stroke="#fff"/>}
      </>}
    </>}
  </svg>;
}

export default function BoardMatrix({page,visible,lines,quiz}:{page:Page;visible:Page["rows"];lines:(c:Piece[])=>ReactNode;quiz:boolean}){
  const {columns}=page;
  const axis=columns.findIndex(c=>/^(시기|연도|날짜|왕|시대|시점|분류|구분|차수|연대|기간|재위)/.test(c));
  const main=axis<0?0:axis;
  return <div className={s.grid} role="table" aria-label={page.title} style={{gridTemplateColumns:columnsFor(page)}}>
    <div role="row" className={s.head}>{columns.map((label,i)=><div key={i} role="columnheader">{label||"구분"}</div>)}</div>
    {visible.map((row,j)=><div className={s.row} key={j} role="row" data-step={j+1}>
      {row.map((cell,i)=><div key={i} role={i===main?"rowheader":"cell"} data-main={i===main}
        data-result={/결과|의의|영향|의미/.test(columns[i])} data-short={words(cell).length<14} data-label={columns[i]}>
        <div>{lines(cell)}{!quiz&&columns[i]==="묘제"&&<Tomb name={words(cell)}/>}</div>
      </div>)}
    </div>)}
  </div>;
}
