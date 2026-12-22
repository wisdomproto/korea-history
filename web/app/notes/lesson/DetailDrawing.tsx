import {Fragment,type ReactNode} from "react";
import type {Page,Piece} from "./board-pages";
import {words,divide,lead} from "./diagram-plan";
import {detailLayout,detailRoutes} from "./detail-layout";
import {evidence} from "./board-evidence";
import {PagodaPairs,PagodaTimeline} from "./PagodaStudy";
import BoardMatrix from "./BoardMatrix";
import HansanSketch from "./HansanSketch";
import s from "./detail-drawing.module.css";

type Props={showRoute:boolean;id:string;sheet:number;page:Page;index:number;quiz:boolean;pages:Page[];
  ink:(cell:Piece[])=>ReactNode;token:(piece:Piece,key:number)=>ReactNode};
const matches:Record<string,string>={
 "미륵사지 석탑":"익산 미륵사지 석탑","정림사지 5층석탑":"정림사지 오층 석탑",
 "감은사지 3층석탑":"감은사지 삼층 석탑","석가탑(무영탑)":"불국사 석가탑","다보탑":"불국사 다보탑",
 "원각사지 10층석탑":"원각사지 십층 석탑","연가 7년명 금동여래입상":"금동연가7년명 여래입상",
 "서산 마애삼존불":"서산 마애 여래 삼존상","부석사 소조아미타여래좌상":"부석사 소조 아미타여래좌상",
 "관촉사 석조미륵보살(논산 은진미륵)":"석조 미륵보살입상",
};
export default function DetailDrawing({showRoute,id,sheet,page,index,quiz,pages,ink,token}:Props){
  const {rows,columns,title}=page;
  const kind=detailLayout(page), visible=rows.slice(0,index+1);
  const complete=!quiz&&index===rows.length-1;
  if(id==="s1-12"&&title==="시대별 석탑 양식 변천")
    return <PagodaTimeline {...{pages,visible,quiz,ink,token}}/>;
  if(id==="s1-12"&&title==="시험 빈출 구분 포인트")
    return <PagodaPairs {...{visible,ink}}/>;
  const prose=rows.every(row=>row.length===1);
  const routes=showRoute&&prose&&complete?detailRoutes(id,sheet,title):undefined;
  const images=new Map<string,string>();
  if(kind==="objects"&&!quiz){
    for(const p of evidence(id))images.set(p.name,p.src);
    for(const p of pages.flatMap(a=>a.rows.flat(2)))if(p.image)images.set(p.text,p.image);
  }
  function lines(cell:Piece[]){
    const chunks=divide(cell,/\n|(?<=[다요]\.)(?=\s)/);
    return chunks.map((chunk,i)=><div key={i} className={s.line}>{ink(chunk)}</div>);
  }
  function branch(cell:Piece[]){
    const [head,body]=lead(cell);
    const anchor=!head.length&&body[0]?.key&&body.length>1&&body[0].text.length<20;
    const label=anchor?[body[0]]:head;
    return <>{label.length>0&&<div className={s.label}>{ink(label)}</div>}
      <div className={s.explain}>{lines(anchor?body.slice(1):body)}</div></>;
  }
  const table=columns.length>1&&rows.every(r=>r.length===columns.length)&&
    (["reigns","sequence","battle","ledger","process","levels","places"].includes(kind)||
     (kind==="recall"&&(columns.length>2||columns[0]!=="키워드"))||
     (kind==="objects"&&columns.includes("묘제"))||
     (kind==="profiles"&&columns.length>=3)||
     (kind==="offices"&&columns.length>=3&&rows.length!==3)||
     (kind==="branches"&&rows.some(r=>r.some(c=>words(c).length>90))));
  if(table)return <BoardMatrix {...{page,visible,lines,quiz}}/>;
  function sections(){
    const groups:number[][]=[];
    rows.forEach(([cell],i)=>{
      if(!groups.length||cell.some(p=>p.group)||/^[①-⑳]/.test(words(cell)))groups.push([]);
      groups.at(-1)!.push(i);
    });
    return <div className={s.groups}>{groups.map(([start,...members])=>{
      if(start>index)return null;
      const heading=rows[start][0];
      const headed=heading.some(p=>p.group)||/^[①-⑳]/.test(words(heading));
      return <section key={start} className={s.section}>
        {headed&&<h4 data-step={start+1}>{ink(heading)}</h4>}
        {(headed?members:[start,...members]).filter(i=>i<=index).map(i=>
          <div key={i} className={s.point} data-step={i+1}>{branch(rows[i][0])}</div>)}
      </section>;
    })}</div>;
  }
  function compare(){
    const two=columns.length===3;
    const order=two?[1,0,2]:columns.map((_,i)=>i);
    return <div className={s.matrix} data-two={two} style={{gridTemplateColumns:two?
      "minmax(0,1fr) minmax(4.5em,15%) minmax(0,1fr)":"minmax(4.5em,14%) repeat("+(columns.length-1)+",minmax(0,1fr))"}}>
      <div className={s.axes}>{order.map(i=><b key={i}>{columns[i]||"비교 기준"}</b>)}</div>
      {visible.map((row,j)=><div key={j} data-step={j+1} className={s.match}>
        {order.map(i=><div key={i} data-axis={i===0}>{!!i&&<small>{columns[i]}</small>}{lines(row[i]??[])}</div>)}
      </div>)}
    </div>;
  }
  function field(cell:Piece[],i:number){
    if(!words(cell)&&!cell.some(p=>p.image))return null;
    return <div className={s.field} key={i}>{columns[i]&&<small>{columns[i]}</small>}<div>{lines(cell)}</div></div>;
  }
  function draw(row:Piece[][],j:number){
    if(kind==="gallery")return <figure key={j} data-step={j+1}>{row.map((cell,i)=><div key={i}>{cell.map(token)}</div>)}</figure>;
    if(prose)return <div key={j} className={s.item} data-step={j+1}>{branch(row[0])}</div>;
    const date=columns.findIndex(c=>/^(연도|시기|발행 시기|설립 시기|날짜|연대|일시|시대|연월|재위|차수|순번)/.test(c));
    if(row.length===2&&date>=0)return <div className={s.item} key={j} data-step={j+1}>
      <div className={s.head}><div className={s.label}>{ink(row[date])}</div></div>
      <div className={s.explain}>{lines(row[1-date])}</div>
    </div>;
    const main=kind==="objects"?columns.findIndex(c=>/석탑명|대표 불상|묘제|대표 작품/.test(c)):
      kind==="recall"?columns.indexOf("키워드"):date===0?1:0;
    const key=row[main]?main:0;
    const anchor=words(row[key]);
    const name=matches[anchor]??anchor, image=images.get(name);
    const end=columns.findIndex(c=>/결과|영향|의의|효과|의미|결정 사항/.test(c));
    const outcome=end!==key&&end!==date&&row[end]&&words(row[end]);
    const rest=row.map((c,i)=>i===key||i===date||(outcome&&i===end)?null:field(c,i));
    return <div className={s.item} data-step={j+1} key={j}>
      <div className={s.head}>
        {date!==key&&row[date]&&<div className={s.date}>{ink(row[date])}</div>}
        <div className={s.label}>{ink(row[key])}</div>
        {image&&token({text:name,image},0)}
      </div>
      {rest.some(Boolean)&&<div className={s.fields}>{rest}</div>}
      {outcome&&<div className={s.result}>{field(row[end],end)}</div>}
    </div>;
  }
  return <div className={s.drawing} data-form={kind} data-count={rows.length} data-prose={prose} data-long={rows.some(r=>words(r.flat()).length>108)}>
    {complete&&title.includes("한산도 대첩이")&&<HansanSketch/>}
    {routes?.length&&<div className={s.routes}>{routes.map((path,i)=><div key={i}>
      {path.map((text,j)=><Fragment key={j}>{j>0&&<i aria-hidden>⟶</i>}<b>{text}</b></Fragment>)}
    </div>)}</div>}
    {kind==="sections"?sections():kind==="compare"?compare():
      <div className={s.net}>{visible.map(draw)}</div>}
  </div>;
}
