"use client";

import { useState } from "react";
import Link from "next/link";
import { HomeIcon } from "@/components/HomeIcons";

const clean = (value:string) => value.replace(/[\s-]/g,"").toLowerCase();
type Entry = {label:string;shortLabel:string;href:string};
const featured = ["/정보처리기사","/공인중개사","/산업안전기사","/사회복지사-1급"];

export default function CertificateList({exams}:{exams:Entry[]}) {
  const [query,setQuery] = useState("");
  const [limit,setLimit] = useState(32);
  const term = clean(query);
  const results = exams.filter(e=>clean(e.label).includes(term)||clean(e.shortLabel).includes(term))
    .sort((a,b)=>a.label.localeCompare(b.label,"ko"));
  return <>
    <input aria-label="자격증 검색" className="exam-sheet w-full !p-4" placeholder="자격증 이름으로 검색" value={query}
      type="search" onChange={e=>{setQuery(e.target.value);setLimit(32)}}/>
    {!term && <section>
      <h2>추천 자격증</h2>
      <div className="exam-shelf">
        {featured.map(href=>exams.find(e=>e.href===href)).map(e=>e &&
          <Link key={e.href} href={e.href} className="exam-sheet"><span className="exam-sticker"><HomeIcon name="quiz"/></span><strong>{e.shortLabel}</strong></Link>)}
      </div>
    </section>}
    <section>
      <h2 aria-live="polite">{term ? "검색 결과" : "전체 자격증"} {results.length}개</h2>
      {!results.length && <p className="my-4">검색어를 줄이거나 다른 이름으로 찾아보세요.</p>}
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {results.slice(0,limit).map(e=><Link key={e.href} href={e.href} prefetch={false} className="flex items-center justify-between gap-2 p-4 font-bold">{e.label}<span aria-hidden>›</span></Link>)}
      </div>
      {limit<results.length && <button className="exam-sheet mx-auto mt-5 font-bold" onClick={()=>setLimit(limit+32)}>더 보기 ＋</button>}
    </section>
  </>;
}
