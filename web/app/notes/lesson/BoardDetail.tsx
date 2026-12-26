import {plateFor} from "./history-plates";
import {Fragment,useState} from "react";
import PassageViewer from "@/components/PassageViewer";
import type {Page,Piece} from "./board-pages";
import {planFor,words,divide,lead} from "./diagram-plan";
import DetailDrawing from "./DetailDrawing";
import {detailLayout} from "./detail-layout";
import d from "./diagram.module.css";
import css from "./sarim.module.css";

type Props={showRoute:boolean;id:string;sheet:number;page:Page;pages:Page[];index:number;quiz:boolean;locked:(i:number)=>boolean;shown:number[];toggle:(i:number,target:Element)=>void};
export default function BoardDetail({showRoute,id,sheet,page,pages,index,quiz,locked,shown,toggle}:Props){
  const [image,setImage]=useState<Piece>();
  function token(piece:Piece,key:number){
    const {text,blank,href}=piece;
    if(piece.image){const src=plateFor(id,text)?.src??piece.image;return <button className={css.picture} key={key} onClick={()=>setImage({...piece,image:src})}>
      <img loading="lazy" src={src} alt={text||"사료 확대"}/>{text}</button>;}
    if(href)return <a key={key} href={href}>{text}</a>;
    if(quiz&&blank!==undefined&&!locked(blank)){
      const open=shown.includes(blank);
      return <button key={key} className={css.answer} data-slot={blank} data-glint={blank%7} aria-pressed={open}
        aria-label={open?text+" 다시 가리기":(blank+1)+"번 정답 보기"}
        onClick={e=>toggle(blank,e.currentTarget)}>{open?text:blank+1}</button>;
    }
    if(piece.key)return <strong key={key} data-highlight={piece.highlight}>{text}</strong>;
    return <Fragment key={key}>{text.split("→").map((s,i)=><Fragment key={i}>
      {i>0&&<span className={css.flow}>→</span>}{s}</Fragment>)}</Fragment>;
  }
  const {columns,rows,title}=page;
  const plan=planFor(page);
  const visible=rows.slice(0,index+1);

  const arrow=<svg aria-hidden="true" className={d.arrow} width="42" height="19" viewBox="0 0 42 19">
    <path d="M2 11 Q20 8 38 10 M28 3 L39 10 28 17" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
  function ink(cell:Piece[]){
    const chunks=divide(cell,/→/);
    if(chunks.length!==2||words(cell).length>22||cell.some(p=>p.image))return cell.map(token);
    return <span className={d.chain} >{chunks.map((chunk,k)=><Fragment key={k}>
      {k>0&&arrow}<span>{chunk.map(token)}</span></Fragment>)}</span>;
  }
  function report(cell:Piece[]){
    const direct=words(cell).startsWith("6조 직계제");
    const consult=words(cell).startsWith("의정부 서사제 시행");
    if(quiz||(!direct&&!consult))return null;
    return <svg className={d.report} viewBox="0 0 260 76" role="img" aria-label={direct?"육조가 의정부를 거치지 않고 왕에게 보고":"육조가 의정부를 거쳐 왕에게 보고"}>
      <g stroke="currentColor" fill="none" strokeWidth="2.3">
        <ellipse cx="29" cy="46" rx="26" ry="19" transform="rotate(-5 29 46)"/>
        <ellipse cx="235" cy="46" rx="22" ry="19" transform="rotate(-4 235 46)"/>
        {direct?<path d="M53 36 Q125 -25 214 35 l-9 -15 M214 35l-16 -1"/>:
          <path d="M58 46h31l-9 -7 M89 46l-9 7 M170 46h36l-9 -7 M206 46l-9 7"/>}
      </g>
      <g fontSize="22" textAnchor="middle" fill="currentColor">
        <text x="29" y="53">6조</text><text x="130" y="53" fill={direct?"#756f68":"currentColor"}>의정부</text>
        <text x="235" y="53">왕</text>
      </g>
      {direct&&<path d="M93 54l72 -17" stroke="#ba3b30" strokeWidth="3"/>}
    </svg>;
  }
  function subject(cell:Piece[]){
    const [head,body]=lead(cell);
    if(head.length)return <><span className={d.term}>{ink(head)}</span>{ink(body)}</>;
    return ink(cell);
  }
  function layout(){
    if(detailLayout(page)!=="custom")return <DetailDrawing {...{showRoute,id,sheet,page,pages,index,quiz,ink,token}}/>;
    if(page.parallel)return <>
      <div className={d.origin} data-step="1">{ink(rows[0][0])}</div>
      <div className={d.tree}>
        {rows.slice(1).map(([name,author,features],i)=>
          <div key={i} className={d.arm} data-on={index>i}>
            {index>i&&<>
              <div className={d.oval} data-step={i+2}>{ink(name)}</div>
              <div className={d.byline}>{ink(author)}</div>
              <ul className={d.features}>{divide(features,/\n/).map((item,k)=>
                <li key={k}>{ink(item)}</li>)}</ul>
            </>}
          </div>)}
      </div>
    </>;
    switch(plan.kind){
    case "crown":{
      const {arms}=plan.reign;
      return <>
        <div data-step="1" className={d.origin}>{subject(rows[0][0])}</div>
        <div className={d.tree}>
          {arms.map(([caption,...items],k)=><div key={k} className={d.arm} data-on={items.some(i=>i<=index)}>
            <div className={d.oval}>{caption}</div>
            {items.filter(i=>i<=index).map(i=><div key={i} data-step={i+1} className={d.twig}>
              {report(rows[i][0])}{subject(rows[i][0])}
            </div>)}
          </div>)}
        </div>
      </>;
    }
    case "parties":return <>
      <div data-step="1" className={d.origin}>{ink(rows[0][0])}　{ink(rows[0][1])}</div>
      <div className={d.tree}>{[1,2].map(i=><div key={i} className={d.arm} data-on={i<=index}>
        {i<=index&&<div data-step={i+1}><span className={d.oval}>{ink(rows[i][0])}</span>
          <div className={d.twig}>{ink(rows[i][1])}</div></div>}
      </div>)}</div>
      {index>=3&&<div className={d.foot} data-step="4"><span className={d.term}>{ink(rows[3][0])}</span>{ink(rows[3][1])}</div>}
    </>;
    case "family":return <>{rows.map((_,i)=>i).filter(i=>i%2===0&&i<=index).map(start=>
      <div key={start}>
        <div className={d.origin}>{quiz?"분화":start>=4||rows.length===2?"서인":start?"동인":"사림"}</div>
        <div className={d.tree}>{rows.slice(start,start+2).map((row,k)=><div key={k} className={d.arm} data-on={start+k<=index}>
          {start+k<=index&&<div data-step={start+k+1}>
            <div>{ink(row[0])}</div><span className={d.oval}>{ink(row[1])}</span>
            {row.slice(2).map((c,i)=><div className={d.twig} key={i}><span className={d.field}>{columns[i+2]}</span>{ink(c)}</div>)}
          </div>}
        </div>)}</div>
      </div>)}</>;
    case "split":return <>{visible.map(([date,change,reason],j)=>{
      const text=words(change);
      const fork=text.match(/^(사림|동인|서인)\s*→\s*(동인|남인|노론)·(서인|북인|소론)$/);
      return <div key={j} className={d.split} data-step={j+1}>
        <div className={d.date}>{ink(date)}</div>
        <div>{fork&&!quiz?<div className={d.fork}><span className={d.oval}>{fork[1]}</span>
          <svg viewBox="0 0 54 80" width="54" height="80" aria-hidden="true"><path d="M1 40 Q24 40 24 12 H51 m-8 -6 8 6 -8 6 M1 40 Q24 40 24 68 H51 m-8 -6 8 6 -8 6" fill="none" stroke="currentColor" strokeWidth="2.3"/></svg>
          <div><span className={d.oval}>{fork[2]}</span><span className={d.oval}>{fork[3]}</span></div></div>:ink(change)}</div>
        <div><span className={d.field}>{columns[2]}</span>{ink(reason)}</div>
      </div>;
    })}</>;
    }
  }
  return <div className={css.detail+" "+d.paper} data-layout={plan.kind}>
    <h3>{title.replace(/^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F|\u200D|\s)+/u,"")||title}</h3>
    {layout()}
    {image?.image&&<PassageViewer src={image.image} label={image.text||"요약노트 사료"} dialogOnly onClose={()=>setImage(undefined)}/>}
  </div>;
}
