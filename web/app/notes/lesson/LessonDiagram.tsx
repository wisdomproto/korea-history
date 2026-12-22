import {useState} from "react";
import type {Card} from "@/lib/lesson-links";
import PassageViewer from "@/components/PassageViewer";
import BoardScene,{Finds} from "./BoardScene";
import {diagrams,type Node} from "./lesson-diagrams";
import {evidence} from "./board-evidence";
import type {Page} from "./board-pages";
import s from "./lesson-diagram.module.css";

const titles:Record<string,string>={
 "정림사지 오층석탑":"정림사지 오층 석탑","감은사지 석탑":"감은사지 삼층 석탑",
 "경천사지 십층석탑":"경천사지 10층석탑","원각사지 십층석탑":"원각사지 십층 석탑",
 "석가탑":"불국사 석가탑","다보탑":"불국사 다보탑","미륵사지 석탑":"익산 미륵사지 석탑",
 "연가 7년명 금동여래입상":"금동연가7년명 여래입상","서산 마애삼존불":"서산 마애 여래 삼존상",
 "반가사유상":"금동 미륵보살 반가사유상","관촉사 석조 미륵보살입상":"석조 미륵보살입상",
 "무령왕릉":"공주 무령왕릉","천마총":"신라 금관","금관가야":"철제 갑옷","대가야":"가야 금동관",
 "정선":"인왕제색도","김홍도":"씨름","신윤복":"월하정인","종묘":"종묘 정전","수원 화성":"거중기",
};
type Props={id:string;cards:Card[];pages:Page[];index:number;quiz:boolean;locked:(i:number)=>boolean;shown:number[];
  toggle:(i:number,target:Element)=>void;map:(event:string)=>void;narrow:boolean};

export default function LessonDiagram({id,cards,pages,index,quiz,locked,shown,toggle,map,narrow}:Props){
  const [zoom,setZoom]=useState<{src:string;label:string}>();
  const images=new Map(evidence(id).map(p=>[p.name,p.src]));
  for(const page of pages)for(const row of page.rows)for(const cell of row)for(const p of cell)
    if(p.image&&p.text)images.set(p.text,p.image);
  const order=new Map(cards.map((c,i)=>[c.answer,i]));
  const step=(n:Node)=>"answer" in n?order.get(n.answer)!:undefined;
  function entry(n:Node,compact=false){
    if("title" in n)return <div className={s.fact}><strong>{n.title}</strong>{n.body&&<span>{n.body}</span>}</div>;
    const i=order.get(n.answer)!;
    if(i>index)return null;
    const {answer,clue,event}=cards[i];
    const open=shown.includes(i);
    const label=titles[answer]??answer;
    const src=images.get(label);
    return <div className={s.term} data-map-event={event} data-step={i+1}>
      {n.tag&&<small>{n.tag}</small>}
      {quiz&&locked(i)?<strong>{answer}</strong>:quiz?<button className={s.blank} data-slot={i} data-glint={i%7} aria-pressed={open} aria-label={open?answer+" 다시 가리기":(i+1)+"번 정답 보기"}
        onClick={e=>toggle(i,e.currentTarget)}>{open?answer:i+1}</button>:
        <button className={s.name} aria-label={answer+" 지도 보기"} title="역사 지도 보기" onClick={()=>map(event!)}>{answer}</button>}
      {!quiz&&id==="s1-01"&&i<4?<svg className={s.find} viewBox="-100 0 200 130"><Finds index={i}/></svg>:
        !quiz&&src&&<button className={s.photo} onClick={()=>setZoom({src,label})}><img src={src} alt={label}/></button>}
      {(!compact||quiz)&&<span>{clue}</span>}
    </div>;
  }
  return <article className={s.canvas} data-narrow={narrow} data-quiz={quiz} data-tree={id==="s3-16"} data-towers={id==="s1-12"}>
    <div className={s.body}>
      {diagrams[id].map((block,b)=>{
        const nodes=block.kind==="matrix"?block.rows.flatMap(([, ...cells])=>cells.flat()):block.nodes;
        const first=nodes.find(n=>"answer" in n);
        if(first&&step(first)!>index)return null;
        return <section key={b} data-kind={block.kind} className={s.block}>
          {block.kind!=="join"&&<h3>{block.heading}</h3>}
          {block.kind==="matrix"?<table>
            <thead><tr><th>{block.heading}</th>{block.columns.map(c=><th key={c}>{c}</th>)}</tr></thead>
            <tbody>{block.rows.map(([name,...cells],r)=>{
              const indices=cells.flat().map(step).filter(i=>i!==undefined);
              const next=block.rows.slice(r+1).flatMap(([, ...rest])=>rest.flat()).find(n=>"answer" in n);
              const showAt=indices[0]??(next?step(next)!:cards.length-1);
              if(showAt>index)return null;
              const compact=["s2-03","s3-02","s6-13","s2-11","s6-15","s7-14","s4-02"].includes(id);
              return <tr key={r}><th scope="row">{name}</th>{cells.map((cell,j)=>
                <td key={j} data-label={block.columns[j]}>{cell.map((n,k)=><div key={k}>{entry(n,compact)}</div>)}</td>)}</tr>
            })}</tbody>
          </table>:<div className={s.nodes} style={{gridTemplateColumns:"repeat("+nodes.length+",minmax(0,1fr))"}}>
            {nodes.map((n,j)=>{
              const previous=nodes.slice(0,j).flatMap(v=>step(v)??[]).at(-1);
              const show=(step(n)??previous??0)<=index;
              return <div className={s.node} key={j} data-on={show}>{show&&entry(n)}</div>
            })}
          </div>}
          {block.kind==="join"&&<h3>{block.heading}</h3>}
        </section>
      })}
    </div>
    {!quiz&&<aside><svg viewBox="1044 0 332 635" className={s.scene}><BoardScene id={id} compact={false} insetOnly/></svg>
      <small>밑줄 친 용어를 누르면 해당 지도로 이동합니다.</small></aside>}
    {zoom&&<PassageViewer dialogOnly src={zoom.src} label={zoom.label} onClose={()=>setZoom(undefined)}/>}
  </article>;
}
