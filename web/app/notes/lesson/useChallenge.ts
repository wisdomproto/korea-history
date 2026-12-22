import {candidates,choose} from "./challenge-pair";
import {playCorrectSound,playWrongSound,playSelectSound} from "@/lib/sounds";
import {useEffect,useMemo,useState} from "react";

type Progress=Record<string,"seen"|"star">;
export function useChallenge(id:string,lists:string[][],sheet:number,enabled:boolean){
  const key="gcnote.challenge.v1."+id;
  const [saved,setSaved]=useState<Progress>({});
  const [round,setRound]=useState<string[]|null>(null);
  const [choice,setChoice]=useState(false);
  const [question,ask]=useState<{index:number;options:string[];selected?:string}|null>(null);
  const [picked,setPicked]=useState<number|null>(null);
  const [opened,setOpened]=useState<string[]>([]);
  const [offline,setOffline]=useState(false);
  useEffect(()=>{
    if(!enabled)return;
    try{
      const data=JSON.parse(localStorage.getItem(key)||"{}");
      if(data&&typeof data==="object")setSaved(data);
    }catch{setOffline(true)}
  },[key,enabled]);
  const keys=lists.map((list,n)=>list.map((text,i)=>n+"."+i+"."+text));
  const all=keys.flat();
  // The page arrays are reconstructed on render, so key the pool by its content.
  const source=enabled?JSON.stringify(lists):"[]";
  const pools=useMemo(()=>{
    const sheets:string[][]=JSON.parse(source);
    const unit=sheets.flat();
    return sheets.map(list=>list.map(answer=>candidates(answer,list,unit)));
  },[source]);
  const eligible=keys.map((list,n)=>list.filter((_,i)=>pools[n]?.[i]?.length));
  const allowed=choice?eligible:keys;
  const starred=allowed.flat().filter(k=>saved[k]==="star");
  const seen=all.filter(k=>saved[k]).length;
  const current=keys[sheet];
  const active=allowed.map(list=>list.filter(k=>!round||round.includes(k)));
  const playable=active.flatMap((list,n)=>list.length?[n]:[]);
  const target=active[sheet];
  const shown=current.flatMap((k,i)=>opened.includes(k)||!target.includes(k)?[i]:[]);
  const done=target.filter(k=>opened.includes(k)).length;
  function save(i:number,status:"seen"|"star"){
    const next={...saved,[current[i]]:status};
    setSaved(next);
    try{localStorage.setItem(key,JSON.stringify(next))}catch{setOffline(true)}
  }
  function pick(i:number|null){
    ask(null);setPicked(i);
  }
  function changeMode(value:boolean){
    if(value&&round&&!eligible[sheet].some(k=>round.includes(k)))setRound(null);
    setChoice(value);setOpened([]);pick(null);
  }
  function prompt(i:number){
    const options=choose(lists[sheet][i],pools[sheet][i]);
    if(!options)return false;
    playSelectSound();
    setPicked(null);ask({index:i,options});
    return true;
  }
  function answer(text:string){
    if(!question||question.selected!==undefined)return;
    const i=question.index;
    const correct=text===lists[sheet][i];
    save(i,correct?"seen":"star");
    setOpened(old=>[...old,current[i]]);
    ask({...question,selected:text});
    if(correct)playCorrectSound();
    else playWrongSound();
  }
  function flip(i:number){
    const k=current[i];
    if(!target.includes(k))return;
    const closing=opened.includes(k);
    setOpened(old=>closing?old.filter(x=>x!==k):[...old,k]);
    pick(closing?null:i);
    if(!closing&&!saved[k])save(i,"seen");
  }
  function rate(star:boolean){
    if(picked===null)return;
    save(picked,star?"star":"seen");
    pick(null);
  }
  function review(){
    const next=round?null:starred;
    setRound(next);setOpened([]);pick(null);
    return next?keys.findIndex(list=>list.some(k=>next.includes(k))):sheet;
  }
  function reset(show=false){
    setOpened(old=>[...old.filter(k=>!current.includes(k)),...(show?target:[])]);
    pick(null);
  }
  return {choice,changeMode,question,prompt,answer,active,playable,picked,pick,round,review,rate,flip,shown,reset,done,offline,
    total:all.length,seen,stars:starred.length,isStar:picked!==null&&saved[current[picked]]==="star",
    excluded:choice&&!round?current.length-target.length:0,amount:target.length,locked:(i:number)=>!target.includes(current[i])};
}
