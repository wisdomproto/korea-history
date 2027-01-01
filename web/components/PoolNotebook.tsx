"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { HomeIcon, NotebookBuddy, OutlineToggleIcon } from "./HomeIcons";
import type { Exam, Question } from "@/lib/types";
import shell from "./national-notebook.module.css";
import { groupPoolConcepts } from "@/lib/pool-units";
import type { PoolData, PoolNote, PoolRef } from "@/lib/pool-notes";
import styles from "./pool.module.css";
import paperStyles from "./civil-paper.module.css";
import { StudyPaper, StudyEmphasis } from "./StudyPaper";
import { BlankToken } from "./BlankToken";
import challengeStyles from "./blank-challenge.module.css";
import { poolAlternative } from "@/lib/blank-answer";
import {commonLanguageCardKey} from "@/lib/common-language";
import {certificateSections, certificateSectionFor, certificateSectionPool} from "@/lib/cert-sections";
import { informationCraftExamUrl } from "@/lib/information-craft-exams";
import { securityAssociateQuestionUrl, SECURITY_ASSOCIATE_SUBJECTS } from "@/lib/security-associate-exams";
import { security2027Study, security2027Source } from "@/lib/security-2027-study";
import studyVisualIndex from "@/lib/study-visual-index.json";
import { ChapterConceptMap, ConceptDiagram, SourceFigure, diagramFor, type SourceVisual, type VisualCatalog } from "./StudyConceptVisual";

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
  theory?: Record<string,{title:string;html:string;comparisonHtml:string}[]>;
  legacyTopics?:Record<string,string>;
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
  const [visuals, setVisuals] = useState<{ stem: string; catalog: VisualCatalog }>({ stem: "", catalog: {} });
  const [error, setError] = useState(false);
  const options = useMemo(() => props.category === "cert" ? certificateSections(props.stem) : [], [props.category, props.stem]);
  const [section, setSection] = useState(() => options[0]?.id ?? "");
  useEffect(() => {
    if (!pool || pool.stem !== props.stem || !options.length) return;
    function restoreSection() {
      if (!pool) return;
      const params = new URLSearchParams(location.search);
      const requested = params.get("section");
      const paper = pool.dates.findIndex(([id]) => id === (params.get("paper") ?? params.get("quizPaper")));
      const number = Number(params.get("no") ?? params.get("quizNo"));
      setSection(requested === "all" ? "" : options.some(option => option.id === requested) ? requested! : certificateSectionFor(pool, paper, number) ?? options[0].id);
    }
    restoreSection();
    window.addEventListener("popstate", restoreSection);
    return () => window.removeEventListener("popstate", restoreSection);
  }, [pool, options, props.stem]);
  const activeSection = options.some(option => option.id === section) ? section : "";
  const scopedPool = useMemo(() => pool?.stem === props.stem ? activeSection ? certificateSectionPool(pool, activeSection) : pool : undefined, [pool, activeSection, props.stem]);
  function selectSection(value: string) {
    const url = new URL(location.href);
    url.searchParams.set("section", value || "all");
    for (const key of ["paper", "no", "concept", "unit", "quizPaper", "quizNo"]) url.searchParams.delete(key);
    window.history.pushState(null, "", url);
    setSection(value);
  }
  useEffect(() => {
    const ac = new AbortController();
    async function load() {
      const r = await fetch("/exam-pools/" + props.id + ".gz", {
        cache: "no-store",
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
  useEffect(() => {
    if (pool?.stem !== props.stem) return;
    const ac = new AbortController();
    const ids = [...new Set(pool.sources?.map(source => source.storageId) ?? [props.id])]
      .filter(id => id in studyVisualIndex);
    Promise.allSettled(ids.map(async id => {
      const response = await fetch(`/study-visuals/${id}.json`, { signal: ac.signal });
      if (!response.ok) throw Error("visual catalog unavailable");
      return response.json() as Promise<VisualCatalog>;
    })).then(results => {
      if (ac.signal.aborted) return;
      const catalog: VisualCatalog = {};
      for (const result of results) if (result.status === "fulfilled") {
        for (const [key, figures] of Object.entries(result.value)) (catalog[key] ??= []).push(...figures);
      }
      setVisuals({ stem: props.stem, catalog });
    });
    return () => ac.abort();
  }, [pool, props.id, props.stem]);
  return (
    <main className={`${shell.course} ${styles.wrap}`}>
      {scopedPool ? (
        <Book key={`${props.stem}:${activeSection}`} {...props} pool={scopedPool} visualCatalog={visuals.stem === props.stem ? visuals.catalog : {}} visualReady={visuals.stem === props.stem} certOptions={options} certSection={activeSection} selectCertSection={selectSection} />
      ) : error ? (
        <p>
          노트를 불러오지 못했습니다.{" "}
          <button onClick={() => location.reload()}>다시 시도</button>
        </p>
      ) : (
        <div className={shell.intro} data-study-intro data-screen-only><div><h1>{props.title} 요약노트</h1><p role="status">기출 개념을 불러오는 중…</p></div></div>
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
  title, exam, examHome, subjects, category, theory,legacyTopics, certOptions, certSection, selectCertSection, visualCatalog, visualReady,
}: Props & { pool: PoolData; certOptions: ReturnType<typeof certificateSections>; certSection: string; selectCertSection: (value: string) => void; visualCatalog: VisualCatalog; visualReady: boolean }) {
  const [mode, setMode] = useState<View>("core");
  const [tocOpen,setTocOpen] = useState(true);
  useEffect(()=>{setTocOpen(!window.matchMedia("(max-width:900px)").matches)},[]);
  const selectedCertTitle = certOptions.find(option => option.id === certSection)?.title;
  const beauty = /^미용사(?:일반|피부|네일)$/.test(pool.stem);
  const constructionSafetyIndustrial = pool.stem === "건설안전산업기사";
  const constructionSafety = pool.stem === "건설안전기사" || constructionSafetyIndustrial;
  const informationAssociate = pool.stem === "정보처리산업기사";
  const informationCraft = /^정보처리기능사(?:-실기베타)?$/.test(pool.stem);
  const externalCraft = pool.stem === "정보처리기능사";
  const securityAssociate = pool.stem === "정보보안산업기사";
  const securityEngineer = pool.stem === "정보보안기사" || securityAssociate;
  const externalArchive = externalCraft || securityAssociate;
  const informationEngineer = /^정보처리기사(?:구)?$/.test(pool.stem) || informationAssociate || informationCraft || securityEngineer;
  const industrialAssociate = pool.stem === "산업안전산업기사";
  const industrialSafety = pool.stem === "산업안전기사" || industrialAssociate;
  const electrician = pool.stem === "전기기능사";
  const fireElectrical = pool.stem === "소방설비기사전기분야";
  const fireIndustrialMechanical = pool.stem === "소방설비산업기사기계";
  const fireMechanical = pool.stem === "소방설비기사기계분야" || fireIndustrialMechanical;
  const fireIndustrial = pool.stem === "소방설비산업기사전기";
  const fireEngineer = fireElectrical || fireMechanical || fireIndustrial;
  const hazmatCraft = pool.stem === "위험물기능사";
  const hazmat = pool.stem === "위험물산업기사" || hazmatCraft;
  const electricalEngineer = /^(전기기사|전기산업기사|전기공사기사|전기공사산업기사)$/.test(pool.stem);
  const realEstate = /^공인중개사-[12]차$/.test(pool.stem);
  const certUnitSubject = selectedCertTitle ? pool.stem.startsWith("컴퓨터활용능력-") ? `컴활-${selectedCertTitle}` : beauty ? `미용-${selectedCertTitle}` : industrialSafety ? `산안-${selectedCertTitle}` : realEstate ? `중개-${selectedCertTitle}` : electrician ? `전기기능-${selectedCertTitle}` : (electricalEngineer || fireEngineer || hazmat || constructionSafety || informationEngineer) ? `${pool.stem}-${selectedCertTitle}` : undefined : undefined;
  const grouped = category === "civil" || !!certUnitSubject;
  const units = useMemo(() => grouped ? groupPoolConcepts(pool, certUnitSubject) : pool.concepts.map(concept => ({
    id:concept[0], title:concept[0], concepts:[concept], questions:concept[2].length,
    drills:concept[1].filter(note=>note[7]!=="summary").length,
  })),[pool,grouped,certUnitSubject]);
  const unitByConcept = useMemo(()=>new Map(units.flatMap(unit=>unit.concepts.map(([name])=>[name,unit.id] as const))),[units]);
  const [unitId,setUnitId] = useState(grouped?units[0]?.id??"":"");
  const [concept, setConcept] = useState("");
  const [quiz, setQuiz] = useState<[number,number] | null>(null);
  const [year, setYear] = useState("");
  const [sourceFilter,setSourceFilter]=useState("");
  const common=!!pool.sources;
  const sourceFor=(p:number)=>pool.sources?.[pool.paperSources?.[p]??-1];
  const sourceMatches=(p:number)=>!sourceFilter||sourceFor(p)?.stem===sourceFilter;
  const accountingArchive = /^전산(?:회계|세무)-[12]급$/.test(pool.stem);
  const individuallyReviewedCertificate = accountingArchive || /^(?:diat-정보통신상식(?:구)?|한식조리기능사|제[과빵]기능사)$/.test(pool.stem);
  const paperPeriod = (p:number) => accountingArchive ? String(Number(pool.dates[p]?.[0]?.slice(5,-2))) : (pool.dates[p]?.[1]??"").slice(0,4);
  const paperLabel=(p:number)=>`${sourceFor(p)?sourceFor(p)!.label+" · ":""}${accountingArchive ? `제${paperPeriod(p)}회` : pool.dates[p]?.[1]??""}`;
  const questionLabel=(number:number)=>securityAssociate ? `${SECURITY_ASSOCIATE_SUBJECTS[Math.floor((number-1)/20)]} ${(number-1)%20+1}번` : `${number}번`;
  const [practiceMode,setPracticeMode] = useState<"duo"|"recall">("duo");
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
  const storage = (common?"gc-common-v1:":"gc-pool-v1:") + id;
  const cardKey=(name:string,note:PoolNote)=>common?commonLanguageCardKey(name,note):JSON.stringify([name,note[3],note[4],note[0]]);
  useEffect(() => {
    try {
      const saved:Record<string,boolean>=JSON.parse(localStorage.getItem(storage)||"{}")||{};
      if(pool.legacyProgress&&!localStorage.getItem(storage+":migrated")){
        const legacy=new Map<string,Record<string,boolean>>();
        for(const [key,records] of Object.entries(pool.legacyProgress)){
          if(key in saved)continue;
          for(const [oldStorage,oldKey] of records){
            if(!legacy.has(oldStorage))legacy.set(oldStorage,JSON.parse(localStorage.getItem(oldStorage)||"{}")||{});
            const value=legacy.get(oldStorage)?.[oldKey];
            if(typeof value==="boolean")saved[key]=saved[key]===true||value;
          }
        }
        localStorage.setItem(storage,JSON.stringify(saved));
        localStorage.setItem(storage+":migrated","1");
      }
      save(saved);
    } catch {}
  }, [storage,pool]);
  const catalog = useMemo(() => {
    const s = query.trim().toLowerCase().replace(/\s/g, "");
    return pool.concepts.filter(
      ([name, notes, refs]) =>
        (!origin || refs.some(([p, n]) => p === origin.p && n === origin.n)) &&
        (!s ||
          [name, units.find(unit=>unit.id===unitByConcept.get(name))?.title??"", ...notes.map((n) => n[0])].some((t) =>
            t.toLowerCase().replace(/\s/g, "").includes(s),
          )),
    );
  }, [query, pool, origin, units, unitByConcept]);
  const list = useMemo(() => {
    const selected = catalog.filter(([name]) => !unitId || unitByConcept.get(name)===unitId);
    if(mode==="summary"&&concept){const index=selected.findIndex(([name])=>name===concept);if(index>0)selected.unshift(...selected.splice(index,1));}
    return selected;
  }, [catalog, unitId, unitByConcept, mode, concept]);
  const studyVisuals = useMemo(() => {
    const normalized = (value: string) => value.normalize("NFC").replace(/\s+/g, "").toLowerCase();
    const seenSources = new Set<string>();
    const seenDiagrams = new Set<string>();
    const selected: { name: string; diagram?: NonNullable<ReturnType<typeof diagramFor>>; figure?: SourceVisual; paper?: number; number?: number }[] = [];
    for (const [name, notes, rows] of list) {
      const diagram = diagramFor(pool.stem, name);
      const useDiagram = diagram && !seenDiagrams.has(diagram.id) ? diagram : undefined;
      if (useDiagram) seenDiagrams.add(useDiagram.id);
      const bodies = new Set(notes.map(note => normalized(note[0])));
      let source: { figure: SourceVisual; paper: number; number: number } | undefined;
      for (const [paper, number] of rows) {
        if (sourceFilter && pool.sources?.[pool.paperSources?.[paper] ?? -1]?.stem !== sourceFilter) continue;
        const key = `${pool.dates[paper]?.[0]}:${number}`;
        if (seenSources.has(key)) continue;
        const match = visualCatalog[key]?.find(item => normalized(item.topic) === normalized(name) || bodies.has(normalized(item.explanation)));
        if (match) { source = { figure: match, paper, number }; seenSources.add(key); break; }
      }
      if (useDiagram || source) selected.push({ name, diagram: useDiagram, ...source });
      if (selected.length >= 12) break;
    }
    return selected;
  }, [list, pool, visualCatalog, sourceFilter]);
  const visibleUnits = useMemo(()=>{const matched=new Set(catalog.map(([name])=>unitByConcept.get(name)));return units.filter(unit=>matched.has(unit.id));},[units,catalog,unitByConcept]);
  useEffect(()=>{if(query.trim()&&visibleUnits.length&&!visibleUnits.some(unit=>unit.id===unitId)){setUnitId(visibleUnits[0].id);setConcept("");}},[query,visibleUnits,unitId]);
  const cards = useMemo(
    () => {
      const eligible = new Map(units.map(unit => [unit.id, unit.concepts.flatMap(([, notes]) => notes.filter(note => note[7] !== "summary"))]));
      return list.flatMap(([name, notes]) =>
        notes.filter(note=>note[7]!=="summary").map((note) => ({
          name,
          note,
          alternative: poolAlternative(note, eligible.get(unitByConcept.get(name) ?? "") ?? []),
          key: cardKey(name,note),
        })),
      );
    },
    [list, units, unitByConcept, common],
  );
  const [review, setReview] = useState<string[]>([]);
  const duoCount=cards.filter(c=>!!c.alternative).length;
  const hasDuo=duoCount>0;
  const active = practiceMode==="duo"&&hasDuo ? cards.filter((c) => !!c.alternative) : cards;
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
  function change(view: View, name=concept, question: [number,number] | null=null, requestedUnit?:string) {
    const nextUnit = requestedUnit ?? (name ? unitByConcept.get(name) ?? unitId : unitId);
    setMode(view); setConcept(name); setUnitId(nextUnit); setQuiz(question); reset();
    if(nextUnit !== unitId || name !== concept || requestedUnit!==undefined){setQuery("");setYear("");}
    if(question && year && paperPeriod(question[0])!==year)setYear("");
    const url = new URL(location.href);
    url.searchParams.set(history?"mode":"view", view);
    if(common)url.hash="";
    if(question&&sourceFilter&&!sourceMatches(question[0])){setSourceFilter("");url.searchParams.delete("source");}
    if(origin && nextUnit && !units.find(unit=>unit.id===nextUnit)?.concepts.some(([, ,refs])=>refs.some(([p,n])=>p===origin.p&&n===origin.n))){
      setOrigin(null);url.searchParams.delete("paper");url.searchParams.delete("no");
    }
    if(grouped)url.searchParams.set("unit",nextUnit||"all");else url.searchParams.delete("unit");
    if(name)url.searchParams.set("concept",name);else url.searchParams.delete("concept");
    if(!grouped&&nextUnit&&!name)url.searchParams.set("concept",nextUnit);
    if(question){url.searchParams.set("quizPaper",pool.dates[question[0]][0]);url.searchParams.set("quizNo",String(question[1]));}
    else{url.searchParams.delete("quizPaper");url.searchParams.delete("quizNo");}
    window.history.pushState(null,"",url);
    document.querySelector("[data-pool-study]")?.scrollIntoView({block:"start"});
  }
  useEffect(() => {
    function restore(){
      const params=new URLSearchParams(location.search);
      const view=views.find(([id])=>id===params.get(history?"mode":"view"))??(common&&params.get("view")==="reference"?views.find(([id])=>id==="summary"):undefined);
      const name=params.get("concept")??"";
      const source=pool.dates.findIndex(([id])=>id===params.get("paper"));
      const no=Number(params.get("no"));
      const questionOrigin=source>=0&&no>0?{p:source,n:no}:null;
      const requested=params.get("unit");
      const oldTopic=location.hash.replace(/^#topic-/,"");
      const restoredUnit=requested??legacyTopics?.[oldTopic];

      setMode(view?.[0]??(questionOrigin?"summary":"core"));
      setConcept(unitByConcept.has(name)?name:"");
      setUnitId(unitByConcept.get(name)??(restoredUnit==="all"||questionOrigin&&!restoredUnit?"":units.some(unit=>unit.id===restoredUnit)?restoredUnit!:(grouped?units[0]?.id??"":"")));
      const requestedSource=params.get("source")??"";
      setSourceFilter(pool.sources?.some(source=>source.stem===requestedSource)?requestedSource:"");
      setOrigin(questionOrigin);
      const paper=pool.dates.findIndex(([id])=>id===params.get("quizPaper"));
      const number=Number(params.get("quizNo"));
      setQuiz(paper>=0&&number>0?[paper,number]:view?.[0]==="quiz"&&questionOrigin?[questionOrigin.p,questionOrigin.n]:null);
      setPage(0);move(0);pick("");filterWrong(false);setNumberPage(0);setQuery("");setYear("");
    }
    restore();window.addEventListener("popstate",restore);return()=>window.removeEventListener("popstate",restore);
  },[pool,history,units,unitByConcept,grouped,common,legacyTopics]);
  function questionHref(p:number,n:number){return informationCraftExamUrl(pool.stem,pool.dates[p][0]) ?? securityAssociateQuestionUrl(pool.stem,pool.dates[p][0],n) ?? (sourceFor(p)?.base??base)+"/exam/"+pool.dates[p][0]+"/"+n+(history?"?fromPool=1":"");}
  function link(p: number, n: number, mask = 0, name=concept) {
    if(p<0||!pool.dates[p]||!sourceMatches(p))return null;
    return (
      <a
        key={p + "." + n}
        href={questionHref(p,n)}
        onClick={event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault(); change("quiz",name,[p,n]);}}}
      >
        {paperLabel(p)} · {questionLabel(n)} {position(mask)} ↗
      </a>
    );
  }
  function pic(note: PoolNote) {
    return note[5] ? <Figure key={note[5]} src={cdn + note[5]} /> : null;
  }
  const featuredVisuals = [...studyVisuals.filter(item => item.diagram).slice(0, 1), ...studyVisuals.filter(item => item.figure && !item.diagram).slice(0, 1)];
  function conceptVisual(name: string, featured = false) {
    const item = studyVisuals.find(visual => visual.name === name);
    if (!item || (!featured && featuredVisuals.includes(item))) return null;
    return <div key={name}>
      {item.diagram && <ConceptDiagram diagram={item.diagram} />}
      {item.figure && item.paper !== undefined && item.number !== undefined && <SourceFigure figure={item.figure} cdn={cdn} citation={link(item.paper, item.number, 0, name)} />}
    </div>;
  }
  function visualSpotlight() {
    const newCertificates = /^(?:diat-정보통신상식(?:구)?|전산(?:회계|세무)-[12]급|한식조리기능사|제[과빵]기능사)$/.test(pool.stem);
    const supported = newCertificates || category === "civil" || pool.stem.startsWith("컴퓨터활용능력-") || beauty || industrialSafety || realEstate || electrician || electricalEngineer || fireEngineer || hazmat || constructionSafety || informationEngineer;
    if (!featuredVisuals.length && (!supported || !list.length)) return null;
    const showIllustration = supported && visualReady && (newCertificates || beauty || industrialSafety || realEstate || electrician || electricalEngineer || fireEngineer || hazmat || constructionSafety || informationEngineer || !studyVisuals.some(item => item.figure));
    const showMap = supported && !featuredVisuals.some(item => item.diagram);
    const points = list.flatMap(([name, notes, refs]) => {
      const note = notes.find(item => item[7] === "summary" && item[0].length <= 180) ?? notes.find(item => item[0].length <= 180) ?? notes[0];
      if (!note?.[0]) return [];
      const needsAnswer = note[2] && note[1] && !note[0].includes(note[1]);
      const sentences = note[0].split(/(?<=[.!?])\s+/);
      const body = needsAnswer ? `${note[0]} → ${note[1]}` : sentences[0].length >= 24 && sentences[0].length <= 180 ? sentences[0] : note[0];
      return [{ name, body, count: refs.filter(([paper]) => sourceMatches(paper)).length }];
    }).sort((a, b) => b.count - a.count).slice(0, 4);
    return <section aria-label="그림으로 이해하기">
      <h3 className={paperStyles.sectionTitle}>그림으로 이해하기</h3>
      {(showIllustration || showMap) && <ChapterConceptMap stem={pool.stem} subject={selectedCertTitle} title={unitTitle} points={points} showIllustration={showIllustration} showMap={showMap} />}
      {featuredVisuals.map(item => conceptVisual(item.name, true))}
    </section>;
  }
  function refs(rows: PoolRef[], name:string) {
    const filtered=rows.filter(([p])=>sourceMatches(p));
    return (
      <details>
        <summary>관련 기출 {filtered.length}문항</summary>
        <div className={styles.refs}>
          {filtered.map(([p, n, m]) => link(p, n, m, name))}
          {!filtered.length&&<small>선택한 시험에 연결된 기출이 없습니다.</small>}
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
    const [body, answer, , p, n] = note;
    const other = cur.alternative;
    const comparison = note[7] === "comparison";
    const has = body.includes(answer);
    const duo = practiceMode!=="recall" && !!other;
    const options = (p + n + cursor) % 2 ? [answer, other] : [other, answer];
    return (
      <article data-study-card className={`${styles.card} ${styles.challenge} ${challengeStyles.board}`}>
        <div className={styles.row}>
          <strong>
            {cursor + 1} / {deck.length} · {duo ? "2지선다" : "빈칸"}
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
          {comparison && duo ? name + "에 대한 옳은 설명은?" : <BlankToken
            prompt={comparison ? name + "에 대한 옳은 설명은?" : has ? body.replaceAll(answer, "___") : body}
            answer={answer} number={cursor+1} revealed={!!picked} onReveal={!duo ? () => pick(answer) : undefined} />}
        </h2>
        {!duo && !picked && <p className={challengeStyles.hint}>답을 떠올린 뒤 번호를 눌러 보세요.</p>}
        {duo && <div className={`${styles.options} ${challengeStyles.choices}`} data-comparison={comparison || undefined}>
          {(
            options.map((o, optionIndex) => (
              <button
                key={o}
                disabled={!!picked}
                data-result={picked ? (answer === o ? "yes" : "no") : ""}
                onClick={() => {
                  pick(o);
                  record(o === answer);
                }}
              >
                <span className={challengeStyles.choiceNumber}>{picked ? o === answer ? "✓" : "×" : optionIndex+1}</span>{o}
              </button>
            ))
          )}
        </div>}
        {picked && (
          <div data-study-feedback aria-live="polite">
            <h3>
              {duo ? picked === answer ? "정답이에요" : "오답이에요. ★ 복습에 추가했어요." : "정답"}{" "}
              · {answer}
            </h3>
            <p>
              {name}{p>=0&&sourceMatches(p)&&<> · {link(p,n,0,name)}</>}
              {common&&refs(pool.concepts.find(c=>c[0]===name)?.[2]??[],name)}
            </p>
            {note[6] && pic(note)}
            {!duo && <div className={challengeStyles.rating}>
              <button aria-pressed={progress[cur.key] === false} onClick={()=>record(false)}>★ 헷갈려요</button>
              <button aria-pressed={progress[cur.key] === true} onClick={()=>record(true)}>✓ 기억했어요</button>
            </div>}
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
  const pageSize=grouped&&unitId?80:size;
  const pages = Math.ceil(list.length / pageSize);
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
  const selectedIndex = unitId ? units.findIndex(unit=>unit.id===unitId)+1 : 0;
  const selectUnit = (index:number) => change(mode,"",null,index?units[index-1].id:"");
  const unitTitle = units.find(unit=>unit.id===unitId)?.title??(grouped?"전체 단원":"전체 개념");
  const unitCount = grouped?"단원":"개념";
  const quizRows = useMemo(()=>{
    const directlyReviewed=new Set(list.flatMap(([,notes])=>notes.map(note=>`${note[3]}:${note[4]}`)));
    const references = list.flatMap(([, ,refs])=>refs.map(([p,n])=>[p,n] as [number,number]));
    if(certOptions.length && !query && !unitId && !origin) references.push(...pool.unlinked.filter(([p,n])=>!pool.invalidQuestions?.some(([invalidPaper,invalidNumber])=>p===invalidPaper&&n===invalidNumber)));
    const invalid = new Set(pool.invalidQuestions?.map(([p,n])=>`${p}:${n}`));
    const rows=Array.from(new Map(references.filter(([p,n])=>!invalid.has(`${p}:${n}`)).map(([p,n])=>[`${p}:${n}`,[p,n] as [number,number]])).values());
    return rows.sort((a,b)=>Number(directlyReviewed.has(`${b[0]}:${b[1]}`))-Number(directlyReviewed.has(`${a[0]}:${a[1]}`))||a[0]-b[0]||a[1]-b[1]);
  },[list,certOptions.length,query,unitId,origin,pool.unlinked,pool.invalidQuestions]);
  const filteredQuiz = quizRows.filter(([p])=>sourceMatches(p)&&(!year||paperPeriod(p)===year));
  const chosenQuiz = quiz&&sourceMatches(quiz[0])&&(!year||paperPeriod(quiz[0])===year)&&(!certSection||certificateSectionFor(pool,quiz[0],quiz[1])===certSection)&&!pool.invalidQuestions?.some(([p,n])=>p===quiz[0]&&n===quiz[1])?quiz:filteredQuiz[0];
  const quizIndex = chosenQuiz ? filteredQuiz.findIndex(([p,n])=>p===chosenQuiz[0]&&n===chosenQuiz[1]) : -1;
  return (
    <>
      <div className={shell.intro} data-study-intro data-screen-only>
        <div><Link href={category==="civil"?"/civil-notes":"/certificates"}>{category==="civil"?"공무원 요약노트":"자격증 요약노트"}</Link>　/　<Link href={examHome}>{exam}</Link>
          <h1>{selectedCertTitle ?? title} {common?"통합 ":""}요약노트</h1>
          <div className={`${shell.subjects} ${styles.subjects}`}>
            {(subjects.length>1 || !certOptions.length) && <select aria-label="과목 변경" value={base+"/notes"} onChange={e=>location.assign(e.target.value)}>{subjects.map(sub=><option key={sub.href} value={sub.href}>{sub.label}</option>)}</select>}
            {!!certOptions.length && <select aria-label={beauty ? "학습 분야" : "시험 세부 과목"} value={certSection} onChange={e=>selectCertSection(e.target.value)}><option value="">{beauty ? "전체 학습 분야" : "전체 시험 과목"}</option>{certOptions.map(option=><option key={option.id} value={option.id}>{option.title}</option>)}</select>}
            <Link href={(pool.sources?.find(source=>source.stem===sourceFilter)?.base??base)+"/exam"}>{common?"시험 기출문제":"전체 기출문제"}</Link>
            {informationEngineer && !informationAssociate && !informationCraft && !securityEngineer && <Link href={pool.stem === "정보처리기사구" ? "/정보처리기사/정보처리기사/notes" : "/정보처리기사구/정보처리기사구/notes"}>{pool.stem === "정보처리기사구" ? "개편 이후 기출 요약" : "개편 이전 기출 요약"}</Link>}
            {securityAssociate && <Link href="/정보보안산업기사/정보보안산업기사/current">2027 출제기준 학습</Link>}
            {/^diat-정보통신상식(?:구)?$/.test(pool.stem) && <Link href="/DIAT/정보통신상식/current">2027 정보통신AI상식 학습</Link>}
            {informationCraft && <><Link href="/programming-craft/notes">현행 프로그래밍기능사 학습</Link><Link href={externalCraft ? "/정보처리기능사-실기베타/정보처리기능사-실기베타/notes" : "/정보처리기능사/정보처리기능사/notes"}>{externalCraft ? "구 실기 기출 요약" : "구 필기 기출 요약"}</Link></>}
          </div>
        </div>
        <div className={shell.stats}><NotebookBuddy theme={category}/><div>기출 개념 <b>{pool.concepts.length.toLocaleString()}개</b> · 빈칸 <b>{certSection ? pool.concepts.reduce((sum,[name,notes])=>sum+notes.filter(note=>note[7]!=="summary"&&progress[cardKey(name,note)]===true).length,0) : Object.values(progress).filter(Boolean).length} / {pool.meta.drills??pool.meta.cards}</b><br/>{accountingArchive ? `${Math.min(...pool.dates.map((_,p)=>Number(paperPeriod(p))))}~${Math.max(...pool.dates.map((_,p)=>Number(paperPeriod(p))))}회` : `${[...pool.dates].sort((a,b)=>a[1].localeCompare(b[1]))[0]?.[1].slice(0,4)}~${[...pool.dates].sort((a,b)=>b[1].localeCompare(a[1]))[0]?.[1].slice(0,4)}`} 기출 <b>{pool.meta.questions}문항</b></div></div>
      </div>
      <div className={shell.layout} data-toc-open={tocOpen}>
        <aside data-study-card className={shell.toc} data-screen-only id="pool-concept-toc" hidden={!tocOpen}>
          <strong>{unitCount} 목차 <small>{units.length}</small></strong>
          <input type="search" aria-label="단원과 개념 검색" placeholder="단원·개념 검색" value={query} onChange={e=>{setQuery(e.target.value);setConcept("");reset()}}/>
          <nav aria-label={`${unitCount} 목록`}>
            {visibleUnits.map(unit=>{
              const index=units.indexOf(unit);
              const correct=unit.concepts.reduce((sum,[name,notes])=>sum+notes.filter(note=>note[7]!=="summary"&&progress[cardKey(name,note)]===true).length,0);
              const questions=sourceFilter?new Set(unit.concepts.flatMap(([, ,refs])=>refs.filter(([p])=>sourceMatches(p)).map(([p,n])=>`${p}:${n}`))).size:unit.questions;
              return <button key={unit.id} aria-current={unitId===unit.id?"step":undefined} onClick={()=>selectUnit(index+1)}><small>{String(index+1).padStart(2,"0")}</small><span>{unit.title}</span><small>{mode==="blank"?`${correct}/${unit.drills}`:questions}</small></button>;
            })}
            {!visibleUnits.length&&<p>검색 결과가 없어요.</p>}
          </nav>
          <small>{mode==="blank"?"빈칸 정답 수 / 전체":"숫자는 관련 기출 문항 수"}</small>
        </aside>
        <div className={shell.study} data-pool-study>
          <header className={shell.head} data-study-header data-screen-only>
            <div className={shell.chapter} data-study-chapter>
              <button className={shell.tocToggle} aria-controls="pool-concept-toc" aria-expanded={tocOpen} aria-label={tocOpen?`${unitCount} 목차 접기`:`${unitCount} 목차 펼치기`} onClick={()=>setTocOpen(open=>!open)}><OutlineToggleIcon open={tocOpen}/><span>목차</span></button>
              <button aria-label={`이전 ${unitCount}`} disabled={selectedIndex<=1} onClick={()=>selectUnit(selectedIndex-1)}>‹</button>
              <select aria-label={`${unitCount} 선택`} value={selectedIndex} onChange={e=>selectUnit(Number(e.target.value))}><option value={0}>전체 {unitCount}</option>{units.map((unit,i)=><option key={unit.id} value={i+1}>{String(i+1).padStart(2,"0")}. {unit.title}</option>)}</select>
              <small>{selectedIndex||"전체"} / {units.length}</small>
              <button aria-label={`다음 ${unitCount}`} disabled={selectedIndex>=units.length} onClick={()=>selectUnit(selectedIndex+1)}>›</button>
            </div>
            <nav data-study-tabs aria-label="학습 모드">{views.map(([id,label,icon])=><button key={id} aria-pressed={mode===id} onClick={()=>change(id)}><HomeIcon name={icon}/>{label}</button>)}</nav>
          </header>
          {common&&<section className={styles.sourceFilter} data-screen-only aria-label="관련 기출 시험 필터">
            <strong>관련 기출 시험</strong>
            <div role="group" aria-label="시험별 필터">
              {[{stem:"",label:"전체 시험"},...pool.sources!].map(source=><button type="button" key={source.stem} aria-pressed={sourceFilter===source.stem} onClick={()=>{
                setSourceFilter(source.stem);setYear("");setQuiz(null);
                const url=new URL(location.href);source.stem?url.searchParams.set("source",source.stem):url.searchParams.delete("source");url.searchParams.delete("quizPaper");url.searchParams.delete("quizNo");window.history.pushState(null,"",url);
              }}>{source.label}</button>)}
            </div>
          </section>}
          {reference&&!theory&&!certUnitSubject&&<div className={styles.reference} data-screen-only><Link href={base+"/notes?view=reference"}>단원별 기본 이론 ↗</Link></div>}
      {(mode==="core"||mode==="summary")&&<p className={styles.caption} data-screen-only>
        기출 {pool.meta.questions.toLocaleString()}문항 중{" "}
        {pool.meta.linked.toLocaleString()}문항 연결 · 발문·지문·선지에 같은
        개념이 여러 번 나와도 한 문항으로 셉니다.{" "}
        {(securityEngineer || individuallyReviewedCertificate) && !!pool.invalidQuestions?.length ? "검수로 정답을 확정하기 어려운 문항은 요약 자료에 연결하고 기출 훈련에서 제외했습니다. " : (industrialSafety || realEstate || electrician || electricalEngineer || fireEngineer || hazmat || constructionSafety || informationEngineer) && !!pool.invalidQuestions?.length ? "원문에 정답 오류가 표시된 문항은 요약 자료로 연결하고 기출 훈련에서 제외했습니다. " : pool.invalidQuestions?.some(([p,n])=>pool.unlinked.some(([up,un])=>p===up&&n===un)) && "원문 오류로 전원 정답 처리된 문항은 빈칸 및 기출 훈련에서 제외했습니다. "}
        {realEstate ? `해당 차수의 전체 원본 기출 이미지 ${pool.meta.images.toLocaleString()}건을 연결했습니다. ` : individuallyReviewedCertificate ? `원본 이미지 ${pool.meta.images.toLocaleString()}건과 자료의 누락·표기 문제를 함께 검수했습니다. ` : beauty || industrialSafety || electrician || electricalEngineer || fireEngineer || hazmat || constructionSafety || informationEngineer ? `원본 기출 이미지 ${pool.meta.images.toLocaleString()}건을 검토했습니다. ` : pool.meta.unread > 0
          ? (certSection ? "전체 시험 기준 이미지 " : "이미지 ") +
            pool.meta.unread.toLocaleString() +
            "건은 문자 자료만으로 확인하기 어려워 원본 문제와 함께 확인하세요. "
          : ""}
        {accountingArchive ? <>보유한 122회까지의 이론 기출을 학습 분야별로 정리했습니다. 실무시험은 <a href="https://license.kacta.or.kr/web/info/BBS_Exam.aspx" target="_blank" rel="noopener noreferrer">한국세무사회 공식 자료실</a>에서 확인하세요. 회차별 세법 기준은 출제 당시와 달라질 수 있습니다. 확인되지 않은 과거 시행일은 회차로 표시합니다.</> : /^diat-정보통신상식(?:구)?$/.test(pool.stem) ? <>정보통신상식 보유 공개 기출 기준입니다. 2027년부터 정보통신AI상식으로 개편됩니다. <Link href="/DIAT/정보통신상식/current">현행 출제기준 학습</Link> · <a href="https://www.ihd.or.kr/introducesubject.do" target="_blank" rel="noopener noreferrer">실기 검정과목 안내</a></> : pool.stem === "한식조리기능사" ? <>과거 공개 필기 기출의 4개 학습 분야로 정리했습니다. 현행 필기는 한식 재료관리·음식조리·위생관리 60문항으로 시행됩니다. <a href="https://www.q-net.or.kr/crf005.do?gId=&gSite=Q&id=crf00503s02&jmCd=7910" target="_blank" rel="noopener noreferrer">Q-Net 출제기준</a>을 함께 확인하세요.</> : /^제[과빵]기능사$/.test(pool.stem) ? <>과거 공개 필기의 공통 5개 학습 분야입니다. 현행 필기는 {pool.stem === "제빵기능사" ? "빵류" : "과자류"} 재료·제조 및 위생관리 60문항입니다. <a href={`https://www.q-net.or.kr/crf005.do?gSite=Q&id=crf00503s02&jmCd=${pool.stem === "제빵기능사" ? "7893" : "7892"}`} target="_blank" rel="noopener noreferrer">Q-Net 출제기준</a>도 확인하세요.</> : pool.stem.startsWith("컴퓨터활용능력-") ? <>공개 기출 당시의 Windows·Office 버전에 따라 기능과 메뉴가 다를 수 있습니다. {selectedCertTitle === "컴퓨터 일반" && "2027년부터 Windows 11과 AI 기초 활용이 출제기준에 반영됩니다. "}<a href="https://license.korcham.net/customer/materialview.do?cd=01&flag=0103&num=320236" target="_blank" rel="noopener noreferrer">2027~2029 출제기준</a>도 함께 확인하세요.</> : beauty ? <>필기시험 60문항을 기출 당시 학습 분야별로 정리했습니다. 현재 법령과 시술 기준은 시험 연도에 따라 달라질 수 있습니다. <a href={pool.stem === "미용사일반" ? "https://www.q-net.or.kr/pageLink.do?jmCd=7937&link=cst%2FcstReport&mcrtrNo=1346" : pool.stem === "미용사피부" ? "https://www.q-net.or.kr/pageLink.do?jmCd=7947&link=cst%2FcstReport&mcrtrNo=1348" : "https://www.q-net.or.kr/pageLink.do?jmCd=7957&link=cst%2FcstReport&mcrtrNo=1343"} target="_blank" rel="noopener noreferrer">Q-Net 2027~2031 출제기준</a></> : securityAssociate ? <>2021년 제17·18회 지안에듀 공개 CBT 수록 자료를 4과목으로 정리했습니다. 외부 원문은 해당 과목·문항 페이지에서 확인할 수 있습니다. <Link href="/정보보안산업기사/정보보안산업기사/current">현행 출제기준 학습</Link></> : securityEngineer ? <>2013~2023년 보유 기출을 필기 5과목으로 정리했습니다. 과거 기술·법령의 기준은 출제 당시와 현행 기준이 다를 수 있습니다. <a href="https://www.cq.or.kr/qh_cusgm01_003.do?bbscttNo=742&inqireCn=&inqireSe=1&menuId=m_100000001236&menuPg=&menuTm=m_100000001235&menuTp=m_100000001235&pageIndex=1" target="_blank" rel="noopener noreferrer">KCA 2027~2029 출제기준 개정 안내</a> · <a href="https://www.law.go.kr/" target="_blank" rel="noopener noreferrer">국가법령정보센터</a></> : informationCraft ? <>2026년부터 프로그래밍기능사로 변경되었습니다. {externalCraft ? "2001~2011년 구 필기 공개 자료를 기준으로 과목별 개념을 정리했습니다. 원문은 외부 기출 자료에서 확인할 수 있습니다." : "2005~2011년 구 실기 베타 공개 자료입니다."} <Link href="/programming-craft/notes">현행 시험 대비 학습</Link></> : informationAssociate ? <>공개 기출(1999~2020)은 개편 전 5과목 기준입니다. 현재 필기는 정보시스템 기반 기술, 프로그래밍언어 활용, 데이터베이스 활용의 3과목입니다. 보유 자료 이후 CBT 시험의 가답안·확정답안은 공식 공개 대상에서 제외됩니다. <a href="https://www.q-net.or.kr/cst006.do?artlSeq=5213449&brdId=Q006&gSite=Q&id=cst00602" target="_blank" rel="noopener noreferrer">Q-Net 2025~2027 출제기준</a> · <a href="https://www.q-net.or.kr/anc002.do?gSite=Q&id=anc00203" target="_blank" rel="noopener noreferrer">CBT 답안 공개 기준</a></> : informationEngineer ? <>{pool.stem === "정보처리기사구" ? "개편 전 공개 기출(2001~2019)의 종전 5과목 자료입니다. 최신 시험 준비에는 개편 이후 요약노트와 출제기준을 함께 활용하세요." : "공개 기출(2020~2022)의 종전 5과목을 2027년 필기 4과목에 대응했습니다. 소프트웨어 설계와 개발 영역은 통합했습니다. 일부 학습 범위 이동은 출제기준에서 확인하세요."} <a href="https://www.q-net.or.kr/crf005.do?gId=&gSite=Q&id=crf00503s02&jmCd=1320" target="_blank" rel="noopener noreferrer">Q-Net 2027~2029 출제기준</a> · <a href="https://www.q-net.or.kr/anc002.do?gSite=Q&id=anc00203" target="_blank" rel="noopener noreferrer">CBT 답안 공개 기준</a></> : industrialSafety ? <>{industrialAssociate ? "공개 기출(2002~2020)의 종전 5과목을 현재 Q-Net 필기 4과목에 대응했습니다." : "공개 기출(2003~2022)을 현재 Q-Net 필기 6과목 명칭에 대응했습니다."} 과거 법정 수치·시설기준은 시험 당시 자료로 확인하고 현행 적용은 관련 법령과 <a href={industrialAssociate ? "https://www.q-net.or.kr/pageLink.do?jmCd=2381&link=cst%2FcstReport&mcrtrNo=477" : "https://www.q-net.or.kr/crf005.do?gId=&gSite=Q&id=crf00503s02&jmCd=1431"} target="_blank" rel="noopener noreferrer">{industrialAssociate ? "Q-Net 출제기준" : "Q-Net 2027~2029 출제기준"}</a>을 참고하세요.</> : constructionSafety ? <>{constructionSafetyIndustrial ? "공개 기출(2002~2020)의 종전 5과목을 현재 필기 4과목에 대응했습니다." : "공개 기출(2003~2022)의 종전 6과목을 현재 필기 5과목에 대응했습니다."} 출제 당시 기준과 현행 법령을 구분하고 <a href={constructionSafetyIndustrial ? "https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=2390&jmInfoDivCcd=D0" : "https://www.q-net.or.kr/crf005.do?gSite=Q&id=crf00503&jmCd=1440"} target="_blank" rel="noopener noreferrer">Q-Net 출제기준</a> 및 <a href="https://www.law.go.kr/법령/산업안전보건기준에관한규칙" target="_blank" rel="noopener noreferrer">산업안전보건기준에 관한 규칙</a>을 확인하세요.</> : hazmat ? <>{hazmatCraft ? "공개 필기 기출(2001~2016)을 현재 두 출제 영역에 맞춰 정리했습니다. 필기 60문항 전체를 기준으로 합격 점수를 판단합니다." : "공개 필기 기출(2002~2020)을 현재 3과목에 대응했습니다. 종전 일반화학은 물질의 물리·화학적 성질, 위험물의 성질과 취급은 위험물 성상 및 취급으로 정리했습니다."} 출제 당시 수치와 법령은 해당 연도 자료이며 현행 기준은 <a href={`https://www.q-net.or.kr/cst006.do?artlSeq=${hazmatCraft ? "5212981" : "5212982"}&brdId=Q006&gSite=Q&id=cst00602`} target="_blank" rel="noopener noreferrer">Q-Net 2025~2029 출제기준</a> 및 <a href="https://www.law.go.kr/법령/위험물안전관리법" target="_blank" rel="noopener noreferrer">위험물안전관리법</a>·<a href="https://www.law.go.kr/법령/위험물안전관리법시행령" target="_blank" rel="noopener noreferrer">시행령 별표 1</a>·<a href="https://www.law.go.kr/법령/위험물안전관리법시행규칙" target="_blank" rel="noopener noreferrer">시행규칙</a>을 참고하세요.</> : fireEngineer ? <>공개 필기 기출({fireIndustrialMechanical ? "2002~2020" : fireIndustrial ? "2003~2020" : "2003~2022"})의 4과목 기준입니다. {fireMechanical && selectedCertTitle === "소방유체역학" && `${fireIndustrialMechanical ? "2002" : "2003"}~2009년 일부 소방유체역학 문항의 소화약제·화학 내용은 과거 기출 단원에서 복습할 수 있습니다. `}2022년 12월 소방시설법·화재예방법 분리 및 NFSC의 NFPC·NFTC 전환 이후 기준이 개정되었으므로 과거 수치·명칭은 출제연도 자료로 확인하세요. <a href={`https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=${fireIndustrialMechanical ? "2900" : fireIndustrial ? "2910" : fireMechanical ? "1900" : "1910"}`} target="_blank" rel="noopener noreferrer">Q-Net 2026~2027 출제기준</a>과 <a href="https://www.law.go.kr/lsInfoP.do?lsId=009503" target="_blank" rel="noopener noreferrer">소방시설법</a>·<a href="https://www.law.go.kr/lsInfoP.do?lsId=014189" target="_blank" rel="noopener noreferrer">화재예방법</a>·{fireMechanical ? <><a href="https://www.law.go.kr/admRulInfoP.do?admRulSeq=2100000281772" target="_blank" rel="noopener noreferrer">옥내소화전 NFTC 102</a>·<a href="https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000281674" target="_blank" rel="noopener noreferrer">스프링클러 NFTC 103</a></> : <a href="https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000275086" target="_blank" rel="noopener noreferrer">자동화재탐지설비 NFTC 203</a>}을 함께 참고하세요.</> : electricalEngineer ? <>공개 필기 기출({pool.stem === "전기산업기사" ? "2002~2020" : pool.stem === "전기공사기사" ? "2002~2022" : pool.stem === "전기공사산업기사" ? "2003~2020" : "2003~2022"})의 5과목 기준입니다. CBT 필기의 가답안·확정답안은 공개 대상에서 제외됩니다. 과거 설비 규정 수치는 출제 연도의 자료이며, 최신 기준은 <a href={pool.stem === "전기공사산업기사" ? "https://www.q-net.or.kr/pageLink.do?jmCd=2150&link=cst%2FcstReport&mcrtrNo=266" : pool.stem === "전기공사기사" ? "https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=1160&jmInfoDivCcd=D0" : pool.stem === "전기산업기사" ? "https://www.q-net.or.kr/pageLink.do?jmCd=2140&link=cst%2FcstReport&mcrtrNo=1383" : "https://www.q-net.or.kr/crf005.do?gId=&gSite=Q&id=crf00503s02&jmCd=1150"} target="_blank" rel="noopener noreferrer">{pool.stem.startsWith("전기공사") ? "Q-Net 출제기준" : "Q-Net 2027~2029 출제기준"}</a>과 <a href="https://kec.kea.kr/sub_search/result.php?cate=report2" target="_blank" rel="noopener noreferrer">한국전기설비규정(KEC) 개정 공고</a>를 확인하세요.</> : electrician ? <>공개 기출(2002~2016)을 현재 필기 3과목의 학습 주제로 정리했습니다. <a href="https://www.q-net.or.kr/crf005.do?gId=&gSite=Q&id=crf00503&jmCd=7780" target="_blank" rel="noopener noreferrer">Q-Net 출제기준</a>을 참고하세요. CBT 필기의 가답안·확정답안은 <a href="https://www.q-net.or.kr/anc002.do?gId=04&gSite=Q&id=anc00203" target="_blank" rel="noopener noreferrer">공개 대상에서 제외</a>됩니다. 2002~2005년 전력공학 문항은 발전·변압과 송배전·보호 주제로 분류했습니다. 개정 전 설비 수치와 접지 방식은 <a href="https://kec.kea.kr/" target="_blank" rel="noopener noreferrer">한국전기설비규정(KEC)</a>에서 현행 기준을 확인하세요.</> : realEstate ? <>공개 기출(2005~2026)의 1차 2과목·2차 3과목 기준입니다. 2025·2026년 기출은 Q-Net 공식 문제지와 최종정답을 연결했으며 원본 이미지로 확인할 수 있습니다. 기존 저장본에 없는 2009년 시험은 <a href="https://www.q-net.or.kr/cst003.do?artlSeq=5013975&boardId=Q004&gId=08&gSite=L&id=cst00302&menuType=cst00309" target="_blank" rel="noopener noreferrer">공식 자료실</a>에서 확인할 수 있습니다. 개정 전 법령과 세율은 출제연도에 따라 다를 수 있습니다. <a href="https://www.law.go.kr/" target="_blank" rel="noopener noreferrer">국가법령정보센터</a>에서 현재 시행 법령을 확인하세요.</> : <>기출 당시 정답과 학습 범위를 기준으로 정리했습니다. 법령·기준은 시험 연도를 확인하세요.</>}
      </p>}
      {securityEngineer && !securityAssociate && (mode === "summary" || mode === "core") && selectedCertTitle && security2027Study[selectedCertTitle] && (
        <details className={shell.panel}>
          <summary>2027~2029 출제기준 보충 학습</summary>
          <p>개정된 출제기준에 맞춘 별도 학습 내용입니다.</p>
          {security2027Study[selectedCertTitle].map(item => <div key={item.title} className="mt-4 border-t border-slate-200 pt-3">
            <strong>{item.title}</strong><p className="mt-1 leading-relaxed">{item.summary}</p>
            {item.source && <a href={item.source} target="_blank" rel="noopener noreferrer">참고 자료 ↗</a>}
          </div>)}
          <a href={security2027Source} target="_blank" rel="noopener noreferrer">KCA 공식 출제기준 PDF ↗</a>
        </details>
      )}
      {mode === "quiz" ? (
        <div className={shell.practice}>
          <div className={shell.row}><strong>관련 기출 {filteredQuiz.length}문항</strong><select aria-label={accountingArchive ? "기출 회차" : "기출 연도"} value={year} onChange={e=>{setYear(e.target.value);setQuiz(null)}}><option value="">{accountingArchive ? "전체 회차" : "전체 연도"}</option>{Array.from(new Set(pool.dates.map((_,p)=>p).filter(sourceMatches).map(paperPeriod))).sort((a,b)=>Number(b)-Number(a)).map(y=><option key={y} value={y}>{y}{accountingArchive ? "회" : "년"}</option>)}</select></div>
          {chosenQuiz ? <>
            <div className={shell.row}><select aria-label="연결 기출 선택" value={`${chosenQuiz[0]}:${chosenQuiz[1]}`} onChange={e=>{const [p,n]=e.target.value.split(":").map(Number);change("quiz",concept,[p,n])}}>{!filteredQuiz.some(([p,n])=>p===chosenQuiz[0]&&n===chosenQuiz[1])&&<option value={`${chosenQuiz[0]}:${chosenQuiz[1]}`}>{paperLabel(chosenQuiz[0])} · {questionLabel(chosenQuiz[1])}</option>}{filteredQuiz.map(([p,n])=><option key={`${p}:${n}`} value={`${p}:${n}`}>{paperLabel(p)} · {questionLabel(n)}</option>)}</select>
              <button disabled={quizIndex<=0} onClick={()=>change("quiz",concept,filteredQuiz[quizIndex-1])}>이전</button><button disabled={quizIndex<0||quizIndex>=filteredQuiz.length-1} onClick={()=>change("quiz",concept,filteredQuiz[quizIndex+1])}>다음</button></div>
            {externalArchive ? <div data-study-card className={shell.panel}><strong>{paperLabel(chosenQuiz[0])} · {questionLabel(chosenQuiz[1])}</strong><p>원본 출처에서 해당 문제와 선지를 확인하세요.</p><a href={questionHref(...chosenQuiz)} target="_blank" rel="noopener noreferrer">원본 기출문제 보기 ↗</a></div> : <PoolPractice key={`${chosenQuiz[0]}:${chosenQuiz[1]}`} stem={sourceFor(chosenQuiz[0])?.stem??pool.stem} paper={pool.dates[chosenQuiz[0]][0]} num={chosenQuiz[1]} href={questionHref(...chosenQuiz)}/>}
            <div data-study-card className={shell.panel}><strong>관련 개념</strong><div className={styles.refs}>{pool.concepts.filter(([, ,rows])=>rows.some(([p,n])=>p===chosenQuiz[0]&&n===chosenQuiz[1])).map(([name])=><button key={name} onClick={()=>change("summary",name)}>{name} →</button>)}</div><Link href={questionHref(...chosenQuiz)}>원본 문제 페이지 ↗</Link></div>
          </>:<p>관련 기출이 없습니다.</p>}
          <details className={shell.panel}><summary>시험 회차 및 연결 보류 문항</summary>{pool.dates.map(([paper],i)=>sourceMatches(i)&&<div className={styles.row} key={paper}><Link href={externalCraft ? questionHref(i,1) : (sourceFor(i)?.base??base)+"/exam/"+paper+(history?"/1?fromPool=1":"")}>{paperLabel(i)} 기출 풀기 →</Link>{pool.unlinked.filter(([p])=>p===i).map(([p,n])=><Link key={n} href={questionHref(p,n)}>연결 보류 {n}번</Link>)}</div>)}</details>
        </div>
      ) : (
        <>
          {origin && (
            <div className={styles.row} data-screen-only>
              <strong>
                {paperLabel(origin.p)} · {questionLabel(origin.n)} 관련 개념
              </strong>
              <button
                onClick={() => {
                  setOrigin(null);
                  setConcept(""); setUnitId(grouped?units[0]?.id??"":""); const url=new URL(location.href);url.searchParams.delete("paper");url.searchParams.delete("no");url.searchParams.delete("concept");url.searchParams.delete("unit");window.history.pushState(null,"",url);
                  setQuery("");
                  reset();
                }}
              >
                과목 전체 보기
              </button>
            </div>
          )}
          <div className={`${styles.row} ${styles.mobileSearch}`} data-screen-only>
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
          {mode === "summary" && grouped ? (
            <StudyPaper exam={exam} subject={selectedCertTitle ?? title} chapter={selectedIndex?String(selectedIndex).padStart(2,"0"):undefined} heading={unitTitle}>
              {visualSpotlight()}
              {!query.trim()&&!origin&&theory?.[unitId]?.map(part=><section key={part.title}>
                <h3 className={paperStyles.sectionTitle}>{part.title} · 기본 이론</h3>
                <div className={shell.body} dangerouslySetInnerHTML={{__html:part.html}}/>
                <div className={shell.body} dangerouslySetInnerHTML={{__html:part.comparisonHtml}}/>
              </section>)}
              {!!theory?.[unitId]?.length&&<h3 className={paperStyles.sectionTitle}>{common?"공통 기출 핵심 개념":"이 시험의 기출 핵심 개념"}</h3>}
              {list.length ? <table className={paperStyles.table}>
                <thead><tr><th scope="col">핵심 개념</th><th scope="col">기출 요약 · 정리</th></tr></thead>
                <tbody>{list.map(([name,notes,rows])=><tr key={name}>
                  <td><div className={paperStyles.term}>{name}</div><span className={paperStyles.count}>{rows.filter(([p])=>sourceMatches(p)).length}문항 출제</span></td>
                  <td><ul className={paperStyles.facts}>{notes.map((note,i)=><li className={paperStyles.fact} key={i}>
                    {note[5]&&<a className={paperStyles.picLink} href={cdn+note[5]} target="_blank" rel="noopener"><img className={paperStyles.image} src={cdn+note[5]} loading="lazy" alt="기출 자료 원본"/></a>}
                    <p><StudyEmphasis body={note[0]} answer={note[1]}/>{note[2]&&!note[0].includes(note[1])&&<> → <mark>{note[1]}</mark></>}</p>
                    {note[6]==="choice"&&<small>원본 선지 문자 인식 · </small>}{link(note[3],note[4],0,name)}
                  </li>)}</ul>
                  {conceptVisual(name)}
                  <details className={paperStyles.sourceList} data-screen-only><summary>관련 기출 {rows.filter(([p])=>sourceMatches(p)).length}문항</summary>{rows.filter(([p])=>sourceMatches(p)).map(([p,n,m])=>link(p,n,m,name))}</details></td>
                </tr>)}</tbody>
              </table>:<p>일치하는 개념이 없습니다.</p>}
            </StudyPaper>
          ) : mode === "blank" ? (
            <>
              <div className={styles.row}>
                <div className={challengeStyles.modes}>{([['recall','빈칸'],['duo',`2지선다 (${duoCount})`]] as const).map(([value,label])=><button key={value} disabled={value==="duo"&&!hasDuo} aria-pressed={(hasDuo?practiceMode:"recall")===value} onClick={()=>{reset();setPracticeMode(value)}}>{label}</button>)}</div>
                <strong>
                  정답{" "}
                  {active.filter((c) => progress[c.key] === true).length} /{" "}
                  {active.length}
                </strong>
              </div>
              {!hasDuo && <p className={styles.caption}>이 단원은 빈칸 모드로 복습할 수 있습니다.</p>}
              {challenge()}
            </>
          ) : !pages ? (
            <p>일치하는 개념이 없습니다.</p>
          ) : (
            <>
              {grouped&&<div className={styles.row}><strong>{unitTitle}</strong><small>{list.length}개 개념 · 빈칸 {cards.length}개</small></div>}
              {visualSpotlight()}
              {mode==="summary"&&pages>1&&pagination}
              {list
                .slice(mode==="core"?0:page*pageSize,mode==="core"?5:page*pageSize+pageSize)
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
                    <article data-study-card className={styles.card} key={name}>
                      <div className={styles.row}>
                        <h2>{name}</h2>
                        <strong>관련 기출 {rows.filter(([p])=>sourceMatches(p)).length}문항</strong>
                      </div>
                      {conceptVisual(name)}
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
  return <div data-study-card className={shell.panel}>{data?<Practice embedded {...data} hideRelatedNotes hideYouTubeInCard/>:error?<p>문제를 불러오지 못했습니다. <Link href={href}>원본 문제 열기 →</Link></p>:<p role="status">기출문제를 불러오는 중…</p>}</div>;
}
