"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "./BrandLogo";
import StudyLink from "./StudyLink";
import { getExamSlugFromPath, getSubjectSlugFromPath, isSiteWideRoute } from "@/lib/exam-context";
import styles from "./footer.module.css";

type Column = {title:string; links:{label:string;href:string}[]};
const categories: Column = {title:"시험 선택",links:[
  {label:"한능검",href:"/한능검"},
  {label:"9급 공무원",href:"/9급-공무원"},
  {label:"자격증",href:"/certificates"},
  {label:"기타 시험",href:"/#other-exams"},
]};
const information: Column = {title:"기출노트",links:[
  {label:"사이트 소개",href:"/about"},{label:"블로그",href:"/blog"},{label:"게시판",href:"/board"},
  {label:"개인정보처리방침",href:"/privacy"},{label:"이용약관",href:"/terms"},{label:"문의",href:"mailto:kil210@tangobook.co.kr"},
]};
const historyStudy: Column = {title:"한능검 학습",links:[
  {label:"기출문제",href:"/exam"},{label:"요약노트",href:"/notes"},{label:"역사 지도",href:"/notes/atlas"},
  {label:"오답노트",href:"/wrong-answers"},{label:"내 기록",href:"/my-record"},
]};

export default function Footer({examNumbers}:{examNumbers:number[]}) {
  const pathname=usePathname();
  const exam=getExamSlugFromPath(pathname);
  const subject=getSubjectSlugFromPath(pathname);
  const history=exam==="한능검"&&!isSiteWideRoute(pathname);
  const columns:Column[]=[categories];
  if(history || pathname==="/") {
    columns.push(historyStudy,{title:"최근 한능검 기출",links:examNumbers.slice(0,5).map(n=>({label:`제${n}회`,href:`/exam/${n}/1`}))});
  } else if(pathname==="/programming-craft/notes") {
    columns.push({title:"프로그래밍기능사",links:[{label:"요약노트 · 빈칸 도전",href:"/programming-craft/notes"},{label:"기출문제",href:"/정보처리기능사/정보처리기능사/exam"}]});
  } else if(exam && subject && !isSiteWideRoute(pathname) && !pathname.startsWith("/civil-notes")) {
    const base=`/${encodeURIComponent(exam)}/${encodeURIComponent(subject)}`;
    columns.push({title:`${subject} 학습`,links:[
      {label:"기출문제",href:base+"/exam"},{label:"요약노트",href:base+"/notes"},{label:"오답노트",href:base+"/wrong-answers"},{label:"내 기록",href:base+"/my-record"},
      {label:"과목 선택",href:`/${encodeURIComponent(exam)}#exam-subjects`},
    ]});
  } else if(pathname.startsWith("/civil-notes")) {
    columns.push({title:"공무원 학습",links:[{label:"공무원 요약노트",href:"/civil-notes"},{label:"일반행정직 과목",href:"/9급-국가직-일반행정#exam-subjects"}]});
  }
  columns.push(information);
  return <footer className={styles.footer}>
    <div className={styles.layout}>
      <div className={styles.brand}>
        <Link href="/" aria-label="기출노트 홈"><BrandLogo className="h-auto w-[119px]"/></Link>
        <p>한능검·공무원·자격증 기출문제와 요약노트, 빈칸 도전으로 함께 공부하세요.</p>
      </div>
      <nav aria-label="하단 사이트 메뉴" className={styles.columns}>
        {columns.map(column=><div key={column.title} className={styles.column}>
          <h2>{column.title}</h2>
          {column.links.map(link=>{const Item=link.href==="/notes/atlas"||link.href==="/notes"?StudyLink:link.href.startsWith("mailto:")?"a":Link;return <Item key={link.href} href={link.href}>{link.label}</Item>})}
        </div>)}
      </nav>
      <div className={styles.copyright}>© {new Date().getFullYear()} gcnote.co.kr · All rights reserved{history&&<span>한국사능력검정시험은 국사편찬위원회 주관 시험입니다</span>}</div>
    </div>
  </footer>;
}
