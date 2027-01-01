"use client";

import {useEffect,useState} from "react";
import {programmingCraftStudy} from "@/lib/programming-craft-study";
import Link from "next/link";
import styles from "./programming-craft.module.css";

const diagrams:Record<string,{label:string;steps:string[];caption:string}>={
 types:{label:"계산 순서",steps:["자료형 확인","괄호·연산자","형 변환","결과 확인"],caption:"정수 나눗셈과 후위 증가에서는 결과의 자료형과 평가 순서가 중요하다."},
 flow:{label:"반복의 순서",steps:["초기화","조건 판정","본문 실행","갱신 → 조건으로"],caption:"조건이 거짓이면 반복을 종료한다."},
 array:{label:"인덱스와 자료",steps:["0 · 10","1 · 20","2 · 30","3 · 40"],caption:"a[1:3]은 인덱스 1과 2만 포함한다."},
 functions:{label:"객체 생성 과정",steps:["클래스","생성자 또는 초기화","인스턴스","메서드 호출"],caption:"C 포인터의 주소 표현 및 역참조도 값과 주소를 구별한다."},
 errors:{label:"Java 실행 과정",steps:["소스 코드","컴파일러","바이트코드","JVM"],caption:"오류 발생 위치에 따라 구문·실행 시간·논리 오류를 구분한다."},
 os:{label:"프로세스 실행 상태",steps:["준비","실행","대기 → 준비","종료"],caption:"입출력이 필요한 실행 프로세스는 대기 상태로 이동하고, 입출력 완료 후 준비 상태가 된다."},
 env:{label:"개발 도구의 흐름",steps:["편집","빌드·실행","디버깅·시험","커밋·푸시"],caption:"변경을 로컬 이력에 저장한 뒤 원격에 전달한다."},
 network:{label:"웹 요청의 흐름",steps:["브라우저","DNS 이름 해석","IP·TCP 연결","HTTPS 서버"],caption:"DNS는 이름을 해석하고, HTTPS는 TLS를 이용해 HTTP를 보호한다."},
 db:{label:"기본키와 외래키",steps:["학생.id (PK)","학생별 수강 기록","수강.student_id (FK)"],caption:"외래키는 참조 대상의 키 값에 연결된다."},
 commands:{label:"트랜잭션",steps:["변경 시작","SQL 실행","결과 검증","COMMIT 또는 ROLLBACK"],caption:"변경을 확정하기 전에는 오류 여부 및 적용 범위를 확인한다."},
 select:{label:"조회 처리 순서",steps:["FROM","WHERE","GROUP BY / HAVING","SELECT / ORDER BY"],caption:"그룹 조건에 HAVING, 행 조건에 WHERE를 사용한다."},
 ui:{label:"사용자 입력 처리",steps:["폼 입력","클라이언트 안내","서버 검증","저장 또는 오류"],caption:"서버 검증은 입력값 변조에 대한 필수 판단 과정이다."},
 test:{label:"테스트 범위",steps:["단위","통합","시스템","인수"],caption:"개별 기능부터 사용자 인수 기준까지 단계적으로 검증한다."},
 security:{label:"접근 통제",steps:["신원 인증","권한 인가","자원 접근","접근 기록"],caption:"권한 부여는 최소 권한 원칙에 따라 수행한다."},
};

type StudyProps = {
 study?: Pick<typeof programmingCraftStudy,"title"|"basis"|"sources"|"subjects">;
 unitDiagrams?: typeof diagrams;
 storageKey?: string;
 backHref?: string;
 backLabel?: string;
 subjectImages?: Record<string,{src:string;alt:string}>;
};

export default function ProgrammingCraftNotebook({study=programmingCraftStudy,unitDiagrams=diagrams,storageKey="programming-craft-drills",backHref="/정보처리기능사/정보처리기능사/notes",backLabel="구 정보처리기능사 기출 기반 노트",subjectImages={}}:StudyProps){
 const [subjectIndex,setSubjectIndex]=useState(0);
 const [unitIndex,setUnitIndex]=useState(0);
 const [view,setView]=useState<"summary"|"blank">("summary");
 const [questionIndex,setQuestionIndex]=useState(0);
 const [picked,setPicked]=useState<string|null>(null);
 const [scores,setScores]=useState<Record<string,boolean>>({});
 const [ready,setReady]=useState(false);
 const [outline,setOutline]=useState(true);
 const subject=study.subjects[subjectIndex],unit=subject.units[unitIndex];
 const key=unit.id+":"+questionIndex;
 const drill=unit.drills[questionIndex];
 const diagram=unitDiagrams[unit.id];
 const image=subjectImages[subject.id];
 const progress=unit.drills.filter((_,i)=>scores[unit.id+":"+i]).length;
 const options=questionIndex%2?[drill.other,drill.answer]:[drill.answer,drill.other];
 useEffect(()=>{
  try{const previous=localStorage.getItem(storageKey);if(previous)setScores(JSON.parse(previous));}catch{}
  setReady(true);
 },[storageKey]);
 useEffect(()=>{if(ready)try{localStorage.setItem(storageKey,JSON.stringify(scores));}catch{}},[scores,ready,storageKey]);
 const chooseSubject=(index:number)=>{setSubjectIndex(index);setUnitIndex(0);setQuestionIndex(0);setPicked(null);};
 const chooseUnit=(index:number)=>{setUnitIndex(index);setQuestionIndex(0);setPicked(null);};
 const chooseQuestion=(index:number)=>{setQuestionIndex(index);setPicked(null);};
 const chooseAnswer=(answer:string)=>{
  if(picked!==null)return;
  setPicked(answer);
  setScores(history=>({...history,[key]:answer===drill.answer}));
 };
 return <main className={styles.course}>
  <header data-study-intro className={styles.hero}>
   <div><p>국가기술자격 · 현행 출제기준</p><h1>{study.title}</h1><p>{study.basis}</p>
   <Link href={backHref}>{backLabel} ↗</Link></div>
  </header>
  <nav className={styles.subjects} aria-label="학습 영역">
   {study.subjects.map((s,i)=><button key={s.id} type="button" aria-pressed={i===subjectIndex} onClick={()=>chooseSubject(i)}>{s.title}</button>)}
  </nav>
  <div className={styles.layout} data-outline={outline}>
   {outline&&<aside data-study-card className={styles.outline}>
    <h2>단원 목차 <span>{subject.units.length}</span></h2>
    {subject.units.map((u,i)=><button type="button" key={u.id} aria-current={i===unitIndex?"page":undefined} onClick={()=>chooseUnit(i)}>{String(i+1).padStart(2,"0")} {u.title}</button>)}
   </aside>}
   <section className={styles.study}>
    <div data-study-header><header data-study-chapter className={styles.toolbar}>
     <button type="button" aria-expanded={outline} onClick={()=>setOutline(s=>!s)}>{outline?"◀":"▶"} 목차</button>
     <button type="button" aria-label="이전 단원" disabled={unitIndex===0} onClick={()=>chooseUnit(unitIndex-1)}>‹</button>
     <h2>{unit.title}</h2>
     <span>{unitIndex+1}/{subject.units.length}</span>
     <button type="button" aria-label="다음 단원" disabled={unitIndex===subject.units.length-1} onClick={()=>chooseUnit(unitIndex+1)}>›</button>
    </header>
    <nav data-study-tabs className={styles.tabs} aria-label="학습 모드">
     <button type="button" aria-pressed={view==="summary"} onClick={()=>setView("summary")}>전체 요약</button>
     <button type="button" aria-pressed={view==="blank"} onClick={()=>setView("blank")}>빈칸 도전</button>
    </nav></div>
    {view==="summary"?<article data-study-card className={styles.paper}>
     <h2>{unit.title}</h2>
     {image && <img src={image.src} alt={image.alt} className="mx-auto mb-4 w-44 rounded-xl" />}
     {diagram && <figure className={styles.diagram}>
      <figcaption>{diagram.label}</figcaption>
      <ol>{diagram.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <p>{diagram.caption}</p>
     </figure>}
     {unit.summary.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
    </article>:<article data-study-card className={styles.challenge}>
     <header><strong>2지선다 · 자체 학습 연습</strong><span>정답 {progress}/{unit.drills.length}</span></header>
     <progress max={unit.drills.length} value={progress} aria-label="단원 암기 진행률"/>
     <div className={styles.numbers}>{unit.drills.map((_,i)=><button key={i} type="button" data-correct={!!scores[unit.id+":"+i]} aria-current={questionIndex===i?"step":undefined} onClick={()=>chooseQuestion(i)}>{i+1}</button>)}</div>
     <h3>{drill.prompt}</h3>
     <div data-study-choices className={styles.options}>{options.map((answer,i)=><button key={answer} type="button" disabled={picked!==null} data-result={picked===null?undefined:answer===drill.answer?"correct":answer===picked?"incorrect":undefined} onClick={()=>chooseAnswer(answer)}>{i+1}. {answer}</button>)}</div>
     {picked!==null&&<div data-study-feedback className={styles.explanation} role="status"><strong>{picked===drill.answer?"정답이에요!":"정답 · "+drill.answer}</strong><p>{drill.why}</p></div>}
     <footer><button type="button" disabled={questionIndex===0} onClick={()=>chooseQuestion(questionIndex-1)}>‹ 이전</button><button type="button" disabled={questionIndex===unit.drills.length-1} onClick={()=>chooseQuestion(questionIndex+1)}>다음 빈칸 ›</button></footer>
    </article>}
   </section>
  </div>
  <footer className={styles.sources}>{study.sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</footer>
 </main>;
}
