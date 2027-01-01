"use client";

import {useEffect,useState,useSyncExternalStore} from "react";
import styles from "./AnswerStats.module.css";

const consentKey="gcnote-share-answers-v1";
const changed="gcnote-share-change";
const endpoint="/api/study/stats";
function setting(){
  try{return localStorage.getItem(consentKey)}catch{return "blocked"}
}
function subscribe(update:()=>void){
  window.addEventListener(changed,update);
  window.addEventListener("storage",update);
  return ()=>{window.removeEventListener(changed,update);window.removeEventListener("storage",update)};
}

export function StatisticsConsent({settings=false}:{settings?:boolean}){
  const mode=useSyncExternalStore(subscribe,setting,()=>"loading");
  const [error,setError]=useState(false);
  function choose(value:string){
    try{
      localStorage.setItem(consentKey,value);
      window.dispatchEvent(new Event(changed));
      setError(false);
    }catch{setError(true)}
  }
  if(mode==="loading"||(!settings&&mode))return null;
  return <section className={styles.panel} aria-label="풀이 통계 참여 설정">
    <strong>전체 시험 풀이 통계 참여 <small>선택</small></strong>
    <p>동의 후 이 브라우저에서 문항마다 처음 채점한 답만 보냅니다. 문항 ID와 선택 번호로 정답률과 선택 비율을 계산하고 합계만 보관합니다.</p>
    <p>참여하지 않아도 통계를 볼 수 있어요. 내 기록에서 언제든 중단할 수 있고, 이미 더한 횟수는 남습니다.</p>
    {mode==="blocked"||error?<p role="alert">브라우저 저장 설정을 확인해 주세요. 참여 설정을 변경하지 못했습니다.</p>:null}
    <div className={styles.actions}>
      {mode==="yes"?<><b>참여 중</b><button type="button" onClick={()=>choose("no")}>동의 철회</button></>:
      <>{mode==="no"?<b>참여 안 함</b>:<button type="button" onClick={()=>choose("no")}>참여 안 함</button>}
      <button type="button" onClick={()=>choose("yes")}>동의하고 참여</button></>}
    </div>
  </section>;
}

type StatsId=number|string;
const pending=new Map<StatsId,Promise<number[]|null>>();
async function load(id:StatsId,choice?:number){
  const res=await fetch(choice?endpoint:endpoint+"?id="+encodeURIComponent(id),{
    method:choice?"POST":"GET",credentials:"omit",referrerPolicy:"origin",
    ...(choice?{headers:{"Content-Type":"application/json"},body:JSON.stringify({consent:true,id,choice}),keepalive:true}:{}),
    cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!res.ok)throw Error("Unavailable");
  return (await res.json()).counts as number[];
}

// Called by the grade button only, never on restoring a saved attempt.
export function shareAnswer(id:StatsId,choice:number){
  if(setting()!=="yes"||pending.has(id))return;
  const key="gcnote-counted-v1-"+id;
  async function submit(){
    if(setting()!=="yes"||localStorage.getItem(key))return load(id);
    localStorage.setItem(key,"1");
    try{return await load(id,choice)}
    catch{localStorage.removeItem(key);return null}
  }
  async function run(){
    return navigator.locks?await navigator.locks.request(key,submit):await submit();
  }
  const task=run();
  pending.set(id,task.catch(()=>null).finally(()=>pending.delete(id)));
}

export default function AnswerStats({id,correct,selected,acceptedAnswers}:{id:StatsId;correct:number;selected:number|null;acceptedAnswers?:number[]}){
  const [values,setValues]=useState<number[]|null>();
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let active=true;
    setValues(undefined);
    (pending.get(id)??load(id)).then(v=>{if(active)setValues(v)}).catch(()=>{if(active)setValues(null)});
    return ()=>{active=false};
  },[id,retry]);
  const accepted=acceptedAnswers??[correct];
  const total=values?.reduce((a,b)=>a+b,0)??0;
  const pct=(count:number)=>Math.round(1000*count/total)/10;
  return <section aria-label="문항별 풀이 통계" aria-live="polite" className={styles.panel}>
    {values===undefined?"풀이 통계 불러오는 중…":values===null?
      <>통계를 불러오지 못했어요. <button type="button" onClick={()=>setRetry(n=>n+1)}>다시 조회</button></>:
      !total?"아직 이 문항에 참여한 풀이가 없어요.":<>
      <div className={styles.heading}><strong>정답률 <b>{pct(accepted.reduce((sum,answer)=>sum+(values[answer-1]??0),0))}%</b></strong><small>참여 답안 {total.toLocaleString()}건</small></div>
      {values.map((count,i)=><div key={i} className={styles.row} data-right={accepted.includes(i+1)}>
        <span>{i+1}번 {accepted.includes(i+1)&&"정답"} {selected===i+1&&"내 답"}</span>
        <span className={styles.track}><span style={{width:pct(count)+"%"}}/></span>
        <span>{pct(count)}%</span>
      </div>)}
    </>}
  </section>;
}
