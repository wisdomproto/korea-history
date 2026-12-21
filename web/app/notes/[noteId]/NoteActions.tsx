"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getWrongAnswers } from "@/lib/wrong-answers";

interface Props { questionIds: number[]; noteTitle: string; broad?: boolean; }

type Order = "latest" | "wrong" | "random";

export default function NoteActions({ questionIds, noteTitle, broad }: Props) {
  const router = useRouter();
  const [count,setCount] = useState(10);
  const [order,setOrder] = useState<Order>("latest");
  const unique=[...new Set(questionIds)].sort((a,b)=>Math.floor(b/1000)-Math.floor(a/1000)||a%1000-b%1000);
  if (!unique.length) return null;
  const handleStudy = () => {
    const sorted=[...unique];
    if(order==="random") {
      for(let i=sorted.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sorted[i],sorted[j]]=[sorted[j],sorted[i]];}
    } else if(order==="wrong") {
      const wrong=new Set(getWrongAnswers().filter(q=>!q.resolved).map(q=>q.questionId));
      sorted.sort((a,b)=>Number(wrong.has(b))-Number(wrong.has(a)));
    }
    sessionStorage.setItem("studySession",JSON.stringify({ids:sorted.slice(0,count),title:noteTitle,totalAvailable:sorted.length}));
    router.push("/study/session");
  };
  return <section className="my-5 rounded-2xl border border-emerald-200 bg-white p-5">
    <div className="mb-4">
      <h2 className="text-base font-extrabold text-slate-800">{broad ? "단원 키워드로 더 풀기" : "관련 기출 학습"}</h2>
      {broad && <p className="mt-1 text-sm text-slate-600">인물·지역이나 오답 선지에만 관련 내용이 나오는 문제도 포함합니다.</p>}
      <p className="mt-1 text-xs text-slate-500">{unique.length}문제 · 학습할 문제 수와 순서를 선택하세요.</p>
    </div>
    <div className="flex flex-wrap gap-2 mb-3">{[5,10,20,50,100].filter(n=>n<unique.length).concat([Math.min(unique.length,200)]).filter((n,i,a)=>a.indexOf(n)===i).map(n=><button key={n} onClick={()=>setCount(n)} aria-pressed={Math.min(count,unique.length)===n} className={`rounded-lg px-3 py-2 text-xs font-bold ${Math.min(count,unique.length)===n?"bg-emerald-700 text-white":"bg-slate-100 text-slate-600"}`}>{n===unique.length?"전체":`${n}문제`}</button>)}</div>
    <div className="flex flex-wrap gap-2 mb-4">{([["latest","최신 회차부터"],["wrong","오답 먼저"],["random","랜덤"]] as [Order,string][]).map(([value,label])=><button key={value} onClick={()=>setOrder(value)} aria-pressed={order===value} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${order===value?"border-emerald-600 text-emerald-700 bg-emerald-50":"border-slate-200 text-slate-500"}`}>{label}</button>)}</div>
    <button onClick={handleStudy} className="w-full rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-800">{Math.min(count,unique.length)}문제 시작하기 →</button>
    <div className="mt-4 border-t border-slate-100 pt-3"><p className="text-xs font-bold text-slate-600 mb-2">최근 연결된 문항</p><div className="flex flex-wrap gap-2">{unique.slice(0,6).map(id=><Link key={id} href={`/exam/${Math.floor(id/1000)}/${id%1000}`} className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600 hover:border-emerald-500">제{Math.floor(id/1000)}회 {id%1000}번</Link>)}</div></div>
  </section>;
}
