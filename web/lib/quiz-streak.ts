"use client";

const key="gcnote.streak.v1";
type Run={count:number;seen:string[]};
const empty:Run={count:0,seen:[]};

function read():Run {
  try {
    const data=JSON.parse(sessionStorage.getItem(key)??"null");
    if(data&&Number.isSafeInteger(data.count)&&Array.isArray(data.seen))return data;
  } catch {}
  return empty;
}

const listeners=new Set<()=>void>();
export function subscribeRun(fn:()=>void){
  listeners.add(fn);
  return ()=>{listeners.delete(fn)};
}
export function streak(){return read().count}

// Count only the first graded attempt per question in this tab.
export function recordResult(id:string,right:boolean){
  const {seen,count}=read();
  if(seen.includes(id))return null;
  try {
    sessionStorage.setItem(key,JSON.stringify({seen:[...seen,id],count:right?count+1:0}));
    listeners.forEach(fn=>fn());
    return right?count+1:0;
  } catch {return null}
}
