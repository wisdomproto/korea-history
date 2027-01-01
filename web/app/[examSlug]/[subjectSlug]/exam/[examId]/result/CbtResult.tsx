"use client";
import {useEffect,useState} from "react";
import {getExamHistory} from "@/lib/exam-history";
import ResultCards,{type ResultStats} from "@/components/ResultCards";
export default function CbtResult({examSlug,subjectSlug,paperId,title,eyebrow,questionTotal,firstHref,base}:{examSlug:string;subjectSlug:string;paperId:string;title:string;eyebrow:string;questionTotal:number;firstHref:string;base:string}) {
  const [stats,setStats]=useState<ResultStats|null>(null);
  useEffect(()=>{
    const record=getExamHistory(examSlug,subjectSlug).find(row=>row.paperId===paperId);
    const total=record?.total??0,correct=record?.score??0;
    setStats({total,correct,wrong:Math.max(0,total-correct),wrongByEra:{}});
  },[examSlug,subjectSlug,paperId]);
  return <ResultCards title={title+" 결과"} eyebrow={eyebrow} stats={stats} questionTotal={questionTotal} firstHref={firstHref} listHref={base+"/exam"} wrongHref={base+"/wrong-answers"} recordHref={base+"/my-record"}/>;
}
