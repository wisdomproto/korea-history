"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMarkedQuestionIds } from "@/lib/marked-questions";

export default function MarkedStudy() {
  const router = useRouter();
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {setIds(getMarkedQuestionIds());}, []);
  if (ids.length === 0) return null;
  function start() {
    sessionStorage.setItem("studySession", JSON.stringify({ids:ids.slice(0,200),title:"헷갈리는 문제",totalAvailable:ids.length}));
    router.push("/study/session");
  }
  return <button onClick={start} className="w-full mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm font-bold text-amber-900">
    <span>★ 헷갈리는 문제 복습 <small className="block mt-1 font-medium text-amber-700">정답을 맞힌 문항도 별표로 다시 학습</small></span><span>{ids.length}문제 →</span>
  </button>;
}
