import {Fragment,useState} from "react";
import PassageViewer from "@/components/PassageViewer";
import type {Page,Piece} from "./board-pages";
import css from "./sarim.module.css";

type Props={page:Page;index:number;quiz:boolean;shown:number[];toggle:(i:number,target:Element)=>void};
export default function BoardDetail({page,index,quiz,shown,toggle}:Props){
  const [image,setImage]=useState<Piece>();
  function token(piece:Piece,key:number){
    const {text,blank,href}=piece;
    if(piece.image)return <button className={css.picture} key={key} onClick={()=>setImage(piece)}>
      <img src={piece.image} alt={text||"사료 확대"}/>{text}</button>;
    if(href)return <a key={key} href={href}>{text}</a>;
    if(quiz&&blank!==undefined){
      const open=shown.includes(blank);
      return <button key={key} className={css.answer} aria-pressed={open}
        aria-label={open?text+" 다시 가리기":(blank+1)+"번 정답 보기"}
        onClick={e=>toggle(blank,e.currentTarget)}>{open?text:blank+1}</button>;
    }
    if(piece.key)return <strong key={key} data-highlight={piece.highlight}>{text}</strong>;
    return <Fragment key={key}>{text.split("→").map((s,i)=><Fragment key={i}>
      {i>0&&<span className={css.flow}>→</span>}{s}</Fragment>)}</Fragment>;
  }
  const fields=Math.max(page.columns.length,...page.rows.map(r=>r.length));
  return <div className={css.detail} data-fields={fields} data-dense={page.rows.length>5}>
    <h3>{page.title}</h3>
    {page.columns.length>0&&<div className={css.headings} style={{gridTemplateColumns:"repeat("+fields+",1fr)"}}>
      {page.columns.map((col,i)=><span key={i}>{col}</span>)}
    </div>}
    <div className={css.branches}>
      {page.rows.slice(0,index+1).map((row,j)=><div key={j} data-step={j+1} className={css.branch}
        style={{gridTemplateColumns:"repeat("+fields+",minmax(0,1fr))"}}>
        {row.map((cell,i)=><div key={i} className={css.cell}>
          {page.columns[i]&&<small>{page.columns[i]}</small>}
          {cell.map(token)}
        </div>)}
      </div>)}
    </div>
    {image?.image&&<PassageViewer src={image.image} label={image.text||"요약노트 사료"} dialogOnly onClose={()=>setImage(undefined)}/>}
  </div>;
}
