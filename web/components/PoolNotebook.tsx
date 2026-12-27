"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { HomeIcon, NotebookBuddy } from "./HomeIcons";
import type { Exam, Question } from "@/lib/types";
import shell from "./national-notebook.module.css";
import type { PoolData, PoolNote, PoolRef } from "@/lib/pool-notes";
import styles from "./pool.module.css";

type Props = {
  stem: string;
  id: string;
  title: string;
  exam: string;
  base: string;
  cdn: string;
  reference: boolean;
  history: boolean;
  category: "civil" | "cert";
  examHome: string;
  subjects: { label:string; href:string }[];
};
const size = 10;
const Practice = dynamic(() => import("./QuestionWithTracking"), { loading: () => <p>문제를 불러오는 중…</p> });
const views = [["core","핵심 암기","book"],["summary","전체 요약","note"],["blank","빈칸 도전","pencil"],["quiz","기출 훈련","quiz"]] as const;
type View = typeof views[number][0];
function Figure({ src }: { src: string }) {
  const [status, setStatus] = useState("loading");
  return (
    <a href={src} target="_blank" rel="noopener">
      {status === "loading" && <span>원본 지문을 불러오는 중…</span>}
      {status === "error" ? (
        <span>지문 이미지 원본 열기 ↗</span>
      ) : (
        <img
          alt="기출 자료 원본 확대"
          src={src}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
        />
      )}
    </a>
  );
}
function position(mask: number) {
  return ["발문", "지문", "①", "②", "③", "④", "⑤", "⑥"]
    .filter((_, i) => mask & (1 << i))
    .join(" · ");
}

export default function PoolNotebook(props: Props) {
  const [pool, setPool] = useState<PoolData>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    async function load() {
      const r = await fetch("/exam-pools/" + props.id + ".gz", {
        signal: ac.signal,
      });
      if (!r.ok) throw Error();
      const bytes = await r.arrayBuffer();
      const stream = new Blob([bytes]).stream();
      const data = await new Response(
        new Uint8Array(bytes)[0] === 31
          ? stream.pipeThrough(new DecompressionStream("gzip"))
          : stream,
      ).json();
      if (data.stem !== props.stem) throw Error();
      if (!ac.signal.aborted) setPool(data);
    }
    load().catch(() => {
      if (!ac.signal.aborted) setError(true);
    });
    return () => ac.abort();
  }, [props.id, props.stem]);
  return (
    <main className={`${shell.course} ${styles.wrap}`}>
      {pool ? (
        <Book {...props} pool={pool} />
      ) : error ? (
        <p>
          노트를 불러오지 못했습니다.{" "}
          <button onClick={() => location.reload()}>다시 시도</button>
        </p>
      ) : (
        <div className={shell.intro}><div><h1>{props.title} 요약노트</h1><p role="status">기출 개념을 불러오는 중…</p></div></div>
      )}
    </main>
  );
}

function Book({
  pool,
  base,
  cdn,
  id,
  reference,
  history,
  title, exam, examHome, subjects, category,
}: Props & { pool: PoolData }) {
  const [mode, setMode] = useState<View>("core");
  const [tocOpen,setTocOpen] = useState(true);
  useEffect(()=>{setTocOpen(!window.matchMedia("(max-width:900px)").matches)},[]);
  const [concept, setConcept] = useState("");
  const [quiz, setQuiz] = useState<[number,number] | null>(null);
  const [year, setYear] = useState("");
  const [self, setSelf] = useState(false);
  const [numberPage,setNumberPage] = useState(0);
  const [query, setQuery] = useState("");
  const [origin, setOrigin] = useState(() => {
    const params = new URLSearchParams(typeof location==="undefined"?"":location.search);
    const p = pool.dates.findIndex(([id]) => id === params.get("paper"));
    const n = Number(params.get("no"));
    return p >= 0 && n > 0 ? { p, n } : null;
  });
  const [page, setPage] = useState(0);
  const [cursor, move] = useState(0);
  const [picked, pick] = useState("");
  const [onlyWrong, filterWrong] = useState(false);
  const [progress, save] = useState<Record<string, boolean>>({});
  const storage = "gc-pool-v1:" + id;
  useEffect(() => {
    try {
      save(JSON.parse(localStorage.getItem(storage) || "{}") || {});
    } catch {}
  }, [storage]);
  const catalog = useMemo(() => {
    const s = query.trim().toLowerCase().replace(/\s/g, "");
    return pool.concepts.filter(
      ([name, notes, refs]) =>
        (!origin || refs.some(([p, n]) => p === origin.p && n === origin.n)) &&
        (!s ||
          [name, ...notes.map((n) => n[0])].some((t) =>
            t.toLowerCase().replace(/\s/g, "").includes(s),
          )),
    );
  }, [query, pool, origin]);
  const list = useMemo(() => catalog.filter(([name]) => !concept || name === concept), [catalog, concept]);
  const cards = useMemo(
    () =>
      list.flatMap(([name, notes]) =>
        notes.filter(note=>note[7]!=="summary").map((note) => ({
          name,
          note,
          key: JSON.stringify([name, note[3], note[4], note[0]]),
        })),
      ),
    [list],
  );
  const [review, setReview] = useState<string[]>([]);
  const hasDuo=cards.some(c=>!!c.note[2]);
  const active = !self&&hasDuo ? cards.filter((c) => !!c.note[2]) : cards;
  const deck = onlyWrong
    ? active.filter((c) => review.includes(c.key))
    : active;
  const cur = deck[cursor];
  const wrong = active.filter((c) => progress[c.key] === false);
  function record(ok: boolean) {
    const next = { ...progress, [cur.key]: ok };
    save(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {}
  }
  function reset() {
    setNumberPage(0);
    setPage(0);
    move(0);
    pick("");
    filterWrong(false);
  }
  function change(view:View, name=concept, question: [number,number] | null = null) {
    setMode(view); setConcept(name); setQuiz(question); reset();
    if(name!==concept){setQuery("");setYear("");}
    if(question && year && !pool.dates[question[0]][1].startsWith(year))setYear("");
    const url = new URL(location.href); url.searchParams.set(history?"mode":"view", view);
    if(name && origin && !pool.concepts.find(([label])=>label===name)?.[2].some(([p,n])=>p===origin.p&&n===origin.n)){setOrigin(null);url.searchParams.delete("paper");url.searchParams.delete("no");}
    if(name) url.searchParams.set("concept",name); else url.searchParams.delete("concept");
    if(question){url.searchParams.set("quizPaper",pool.dates[question[0]][0]);url.searchParams.set("quizNo",String(question[1]));}else{url.searchParams.delete("quizPaper");url.searchParams.delete("quizNo");}
    window.history.pushState(null,"",url);
    document.querySelector("[data-pool-study]")?.scrollIntoView({block:"start"});
  }
  useEffect(() => {
    function restore(){const p=new URLSearchParams(location.search); const v=views.find(([id])=>id===p.get(history?"mode":"view"));setMode(v?.[0]??(p.has("paper")?"summary":"core"));setConcept(pool.concepts.some(([name])=>name===p.get("concept"))?p.get("concept")!:"");const source=pool.dates.findIndex(([id])=>id===p.get("paper"));const no=Number(p.get("no"));setOrigin(source>=0&&no>0?{p:source,n:no}:null);const paper=pool.dates.findIndex(([id])=>id===p.get("quizPaper"));const q=Number(p.get("quizNo"));setQuiz(paper>=0&&q>0?[paper,q]:null);setPage(0);move(0);pick("");filterWrong(false);setNumberPage(0);setQuery("");setYear("");}
    restore(); window.addEventListener("popstate",restore); return ()=>window.removeEventListener("popstate",restore);
  },[pool,history]);
  function questionHref(p:number,n:number){return base+"/exam/"+pool.dates[p][0]+"/"+n+(history?"?fromPool=1":"");}
  function link(p: number, n: number, mask = 0, name=concept) {
    return (
      <a
        key={p + "." + n}
        href={questionHref(p,n)}
        onClick={event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault(); change("quiz",name,[p,n]);}}}
      >
        {pool.dates[p][1]} · {n}번 {position(mask)} ↗
      </a>
    );
  }
  function pic(note: PoolNote) {
    return note[5] ? <Figure key={note[5]} src={cdn + note[5]} /> : null;
  }
  function refs(rows: PoolRef[], name:string) {
    return (
      <details>
        <summary>관련 기출 {rows.length}문항</summary>
        <div className={styles.refs}>
          {rows.map(([p, n, m]) => link(p, n, m, name))}
        </div>
      </details>
    );
  }
  function turn(step: number) {
    move(cursor + step);
    setNumberPage(Math.floor((cursor+step)/24));
    pick("");
    document
      .querySelector("article progress")
      ?.closest("article")
      ?.scrollIntoView({ block: "center" });
  }
  function challenge() {
    if (!cur) return <p>해당하는 빈칸이 없습니다.</p>;
    const { name, note } = cur;
    const [body, answer, other, p, n] = note;
    const comparison = note[7] === "comparison";
    const has = body.includes(answer);
    const duo = !self && !!other;
    const options = (p + n + cursor) % 2 ? [answer, other] : [other, answer];
    return (
      <article className={`${styles.card} ${styles.challenge}`}>
        <div className={styles.row}>
          <strong>
            {cursor + 1} / {deck.length} · {duo ? "2지선다" : "직접 떠올리기"}
          </strong>
          <button
            onClick={() => {
              setReview(wrong.map((c) => c.key));
              filterWrong(!onlyWrong);
              pick("");
              move(0);
              setNumberPage(0);
            }}
            disabled={!onlyWrong && !wrong.length}
          >
            {onlyWrong ? "전체로 돌아가기" : "틀린 빈칸 " + wrong.length}
          </button>
        </div>
        <progress aria-label="빈칸 정답 수" max={deck.length} value={deck.filter(c=>progress[c.key]===true).length} />
              {deck.length>1&&<div className={styles.numberGrid}>{deck.length>24&&<div className={shell.numberPager}><button disabled={numberPage===0} onClick={()=>setNumberPage(p=>p-1)}>‹</button><small>{numberPage*24+1}–{Math.min(deck.length,(numberPage+1)*24)} / {deck.length}번</small><button disabled={(numberPage+1)*24>=deck.length} onClick={()=>setNumberPage(p=>p+1)}>›</button></div>}<nav aria-label="빈칸 선택" className={shell.numbers}>{deck.slice(numberPage*24,(numberPage+1)*24).map((c,i)=>{const n=numberPage*24+i;return <button key={c.key} aria-current={cursor===n?"step":undefined} data-state={progress[c.key]} onClick={()=>{move(n);pick("")}}>{n+1}</button>})}</nav></div>}

        {!duo && has && name !== answer && <strong>{name}</strong>}
        {!note[6] && pic(note)}
        <h2>
          {comparison ? name + "에 대한 옳은 설명은?" : has ? body.replaceAll(answer, "〔　　 〕") : body + " → 〔　　 〕"}
        </h2>
        <div className={styles.options} data-comparison={comparison || undefined}>
          {duo ? (
            options.map((o) => (
              <button
                key={o}
                disabled={!!picked}
                data-result={picked ? (answer === o ? "yes" : "no") : ""}
                onClick={() => {
                  pick(o);
                  record(o === answer);
                }}
              >
                {o}
              </button>
            ))
          ) : !picked ? (
            <button onClick={() => pick(answer)}>정답 확인</button>
          ) : null}
        </div>
        {picked && (
          <div aria-live="polite">
            <h3>
              {duo
                ? picked === answer
                  ? "정답이에요"
                  : "다시 기억해 두세요"
                : "정답"}{" "}
              · {answer}
            </h3>
            <p>
              {name} · {link(p, n,0,name)}
            </p>
            {note[6] && pic(note)}
            {!duo && (
              <div className={styles.options}>
                {[false, true].map((ok) => (
                  <button
                    key={String(ok)}
                    aria-pressed={progress[cur.key] === ok}
                    onClick={() => record(ok)}
                  >
                    {ok ? "기억했어요" : "다시 볼래요"}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className={styles.row}>
          <button disabled={!cursor} onClick={() => turn(-1)}>
            ‹ 이전
          </button>
          <button
            className={styles.action}
            onClick={() => turn(cursor === deck.length - 1 ? -cursor : 1)}
          >
            {cursor === deck.length - 1 ? "처음으로" : "다음 빈칸 →"}
          </button>
        </div>
      </article>
    );
  }
  const pages = Math.ceil(list.length / size);
  const pagination = (
    <div className={styles.row}>
      <button
        disabled={!page}
        onClick={() => {
          setPage(page - 1);
          window.scrollTo(0, 0);
        }}
      >
        ‹ 이전
      </button>
      <span>
        {page + 1} / {pages}
      </span>
      <button
        disabled={page + 1 >= pages}
        onClick={() => {
          setPage(page + 1);
          window.scrollTo(0, 0);
        }}
      >
        다음 ›
      </button>
    </div>
  );
  const selectedIndex = concept ? pool.concepts.findIndex(([name]) => name === concept) + 1 : 0;
  const selectConcept = (index:number) => change(mode,index ? pool.concepts[index-1][0] : "");
  const quizRows = Array.from(new Map(list.flatMap(([, ,rows])=>rows).map(([p,n])=>[`${p}:${n}`,[p,n] as [number,number]])).values()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const filteredQuiz = quizRows.filter(([p])=>!year||pool.dates[p][1].startsWith(year));
  const chosenQuiz = quiz ?? filteredQuiz[0];
  const quizIndex = chosenQuiz ? filteredQuiz.findIndex(([p,n])=>p===chosenQuiz[0]&&n===chosenQuiz[1]) : -1;
  return (
    <>
      <div className={shell.intro}>
        <div><Link href={category==="civil"?"/civil-notes":"/certificates"}>{category==="civil"?"공무원 요약노트":"자격증 요약노트"}</Link>　/　<Link href={examHome}>{exam}</Link>
          <h1>{title} 요약노트</h1>
          <div className={`${shell.subjects} ${styles.subjects}`}>
            <select aria-label="과목 변경" value={base+"/notes"} onChange={e=>location.assign(e.target.value)}>{subjects.map(sub=><option key={sub.href} value={sub.href}>{sub.label}</option>)}</select>
            <Link href={base+"/exam"}>전체 기출문제</Link>
          </div>
        </div>
        <div className={shell.stats}><NotebookBuddy theme={category}/><div>기출 개념 <b>{pool.concepts.length.toLocaleString()}개</b> · 빈칸 <b>{Object.values(progress).filter(Boolean).length} / {pool.meta.drills??pool.meta.cards}</b><br/>{pool.dates.at(-1)?.[1].slice(0,4)}~{pool.dates[0]?.[1].slice(0,4)} 기출 <b>{pool.meta.questions}문항</b></div></div>
      </div>
      <div className={shell.layout} data-toc-open={tocOpen}>
        <aside className={shell.toc} id="pool-concept-toc" hidden={!tocOpen}>
          <strong>개념 목차 <small>{pool.concepts.length}</small></strong>
          <input type="search" aria-label="개념 검색" placeholder="개념·핵심 문장 검색" value={query} onChange={e=>{setQuery(e.target.value);setConcept("");reset()}}/>
          <nav aria-label="개념 목록">
            <button aria-current={!concept?"step":undefined} onClick={()=>change(mode,"")}><small>≡</small><span>전체 개념</span><small>{catalog.length}</small></button>
            {catalog.map(([name,,rows])=><button key={name} aria-current={concept===name?"step":undefined} onClick={()=>change(mode,name)}><small>·</small><span>{name}</span><small>{rows.length}</small></button>)}
          </nav>
          <small>숫자는 관련 기출 문항 수</small>
        </aside>
        <div className={shell.study} data-pool-study>
          <header className={shell.head}>
            <div className={shell.chapter}>
              <button className={shell.tocToggle} aria-controls="pool-concept-toc" aria-expanded={tocOpen} aria-label={tocOpen?"개념 목차 접기":"개념 목차 펼치기"} onClick={()=>setTocOpen(open=>!open)}><span aria-hidden="true">☰</span> 목차</button>
              <button aria-label="이전 개념" disabled={selectedIndex===0} onClick={()=>selectConcept(selectedIndex-1)}>‹</button>
              <select aria-label="개념 선택" value={selectedIndex} onChange={e=>selectConcept(Number(e.target.value))}><option value={0}>전체 개념</option>{pool.concepts.map(([name],i)=><option key={name} value={i+1}>{name}</option>)}</select>
              <small>{selectedIndex||"전체"} / {pool.concepts.length}</small>
              <button aria-label="다음 개념" disabled={selectedIndex>=pool.concepts.length} onClick={()=>selectConcept(selectedIndex+1)}>›</button>
            </div>
            <nav aria-label="학습 모드">{views.map(([id,label,icon])=><button key={id} aria-pressed={mode===id} onClick={()=>change(id)}><HomeIcon name={icon}/>{label}</button>)}</nav>
          </header>
          {reference&&<div className={styles.reference}><Link href={base+"/notes?view=reference"}>단원별 기본 이론 ↗</Link></div>}
      {(mode==="core"||mode==="summary")&&<p className={styles.caption}>
        기출 {pool.meta.questions.toLocaleString()}문항 중{" "}
        {pool.meta.linked.toLocaleString()}문항 연결 · 발문·지문·선지에 같은
        개념이 여러 번 나와도 한 문항으로 셉니다.{" "}
        {pool.meta.unread > 0
          ? "이미지 " +
            pool.meta.unread.toLocaleString() +
            "건은 문자 자료만으로 확인하기 어려워 원본 문제와 함께 확인하세요. "
          : ""}
        기출 당시 정답과 학습 범위를 기준으로 정리했습니다. 법령·기준은 시험 연도를
        확인하세요.
      </p>}
      {mode === "quiz" ? (
        <div className={shell.practice}>
          <div className={shell.row}><strong>관련 기출 {filteredQuiz.length}문항</strong><select aria-label="기출 연도" value={year} onChange={e=>{setYear(e.target.value);setQuiz(null)}}><option value="">전체 연도</option>{Array.from(new Set(pool.dates.map(([,date])=>date.slice(0,4)))).map(y=><option key={y} value={y}>{y}년</option>)}</select></div>
          {chosenQuiz ? <>
            <div className={shell.row}><select aria-label="연결 기출 선택" value={`${chosenQuiz[0]}:${chosenQuiz[1]}`} onChange={e=>{const [p,n]=e.target.value.split(":").map(Number);change("quiz",concept,[p,n])}}>{!filteredQuiz.some(([p,n])=>p===chosenQuiz[0]&&n===chosenQuiz[1])&&<option value={`${chosenQuiz[0]}:${chosenQuiz[1]}`}>{pool.dates[chosenQuiz[0]][1]} · {chosenQuiz[1]}번</option>}{filteredQuiz.map(([p,n])=><option key={`${p}:${n}`} value={`${p}:${n}`}>{pool.dates[p][1]} · {n}번</option>)}</select>
              <button disabled={quizIndex<=0} onClick={()=>change("quiz",concept,filteredQuiz[quizIndex-1])}>이전</button><button disabled={quizIndex<0||quizIndex>=filteredQuiz.length-1} onClick={()=>change("quiz",concept,filteredQuiz[quizIndex+1])}>다음</button></div>
            <PoolPractice key={`${chosenQuiz[0]}:${chosenQuiz[1]}`} stem={pool.stem} paper={pool.dates[chosenQuiz[0]][0]} num={chosenQuiz[1]} href={questionHref(...chosenQuiz)}/>
            <div className={shell.panel}><strong>관련 개념</strong><div className={styles.refs}>{pool.concepts.filter(([, ,rows])=>rows.some(([p,n])=>p===chosenQuiz[0]&&n===chosenQuiz[1])).map(([name])=><button key={name} onClick={()=>change("summary",name)}>{name} →</button>)}</div><Link href={questionHref(...chosenQuiz)}>원본 문제 페이지 ↗</Link></div>
          </>:<p>관련 기출이 없습니다.</p>}
          <details className={shell.panel}><summary>전체 시험 회차 및 연결 보류 문항</summary>{pool.dates.map(([paper,date],i)=><div className={styles.row} key={paper}><Link href={base+"/exam/"+paper+(history?"/1?fromPool=1":"")}>{date} 기출 풀기 →</Link>{pool.unlinked.filter(([p])=>p===i).map(([p,n])=><Link key={n} href={questionHref(p,n)}>연결 보류 {n}번</Link>)}</div>)}</details>
        </div>
      ) : (
        <>
          {origin && (
            <div className={styles.row}>
              <strong>
                {pool.dates[origin.p][1]} · {origin.n}번 관련 개념
              </strong>
              <button
                onClick={() => {
                  setOrigin(null);
                  setConcept(""); const url=new URL(location.href);url.searchParams.delete("paper");url.searchParams.delete("no");url.searchParams.delete("concept");window.history.pushState(null,"",url);
                  setQuery("");
                  reset();
                }}
              >
                과목 전체 보기
              </button>
            </div>
          )}
          <div className={`${styles.row} ${styles.mobileSearch}`}>
            <input
              aria-label="본문 개념 검색"
              placeholder="개념이나 핵심 문장 검색"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setConcept("");
                reset();
              }}
            />
            <span>{list.length}개 개념</span>
          </div>
          {mode === "blank" ? (
            <>
              <div className={styles.row}>
                <div className={shell.mode}>{["2지선다","직접 떠올리기"].map((label,i)=><button key={label} disabled={i===0&&!hasDuo} aria-pressed={i===0?!self&&hasDuo:self||!hasDuo} onClick={()=>{reset();setSelf(i===1)}}>{label}</button>)}</div>
                <strong>
                  정답{" "}
                  {active.filter((c) => progress[c.key] === true).length} /{" "}
                  {active.length}
                </strong>
              </div>
              {challenge()}
            </>
          ) : !pages ? (
            <p>일치하는 개념이 없습니다.</p>
          ) : (
            <>
              {mode==="summary"&&pages>1&&pagination}
              {list
                .slice(mode==="core"?0:page*size,mode==="core"?5:page*size+size)
                .map(([name, notes, rows]) => {
                  const fact = (note: PoolNote, i: number) => (
                    <div className={styles.fact} key={i}>
                      {pic(note)}
                      {note[6] === "choice" && (
                        <small>원본 선지 문자 인식</small>
                      )}
                      <p>
                        {note[0]}
                        {note[2] && !note[0].includes(note[1]) && (
                          <strong> → {note[1]}</strong>
                        )}
                      </p>
                      {link(note[3], note[4], 0, name)}
                    </div>
                  );
                  return (
                    <article className={styles.card} key={name}>
                      <div className={styles.row}>
                        <h2>{name}</h2>
                        <strong>관련 기출 {rows.length}문항</strong>
                      </div>
                      {notes.slice(0, 2).map(fact)}
                      {notes.length > 2 && (
                        <details>
                          <summary>
                            핵심 문장 {notes.length - 2}개 더 보기
                          </summary>
                          {notes.slice(2).map(fact)}
                        </details>
                      )}
                      {refs(rows,name)}
                    </article>
                  );
                })}
              {mode==="summary"?(pages>1?pagination:null):<div className={styles.row}><button onClick={()=>change("summary")}>전체 요약 읽기 →</button><button className={styles.action} onClick={()=>change("blank")}>빈칸 도전 →</button></div>}
            </>
          )}
        </>
      )}
        </div>
      </div>
    </>
  );
}

function PoolPractice({stem,paper,num,href}:{stem:string;paper:string;num:number;href:string}){
  const [data,setData]=useState<{exam:Exam;question:Question}|null>(null);
  const [error,setError]=useState(false);
  useEffect(()=>{const ac=new AbortController();fetch("/api/pool-practice?"+new URLSearchParams({stem,paper,num:String(num)}),{signal:ac.signal}).then(async res=>{if(!res.ok)throw Error();const result=await res.json();if(!ac.signal.aborted)setData(result)}).catch(()=>{if(!ac.signal.aborted)setError(true)});return ()=>ac.abort()},[stem,paper,num]);
  return <div className={shell.panel}>{data?<Practice embedded {...data} hideRelatedNotes hideYouTubeInCard/>:error?<p>문제를 불러오지 못했습니다. <Link href={href}>원본 문제 열기 →</Link></p>:<p role="status">기출문제를 불러오는 중…</p>}</div>;
}