"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import PassageViewer from "@/components/PassageViewer";
import QuestionWithTracking from "@/components/QuestionWithTracking";
import { canOpenSourceQuestion, examLabel, imageAppearanceLabel, isExamScan, isVisualSource, sourceKinds, sourceSelection, type SourceKind, type StudySource } from "@/lib/source-types";
import type { Exam, Question } from "@/lib/types";
import { originalPaper } from "@/lib/exam-choice-sources";
import { atlasHref, backToNote } from "@/lib/atlas-navigation";
import { IMJIN_NOTE } from "@/lib/imjin-links";
import { KINGS_NOTE } from "@/lib/king-study";
import { materials, type MaterialId } from "../imjin/materials";
import { useResource } from "./useResource";
import { useLessonDialog } from "../imjin/useLessonDialog";
import styles from "./sources.module.css";

type Mode = "all" | "lesson" | "atlas" | "material";
interface Props { comicSources?: StudySource[]; note?: string; event?: string; mode: Mode; title?: string; group?:string }
type Kind = SourceKind | "all";
type Panel = "gallery" | "picture" | "solve" | "zoom";

function show(panel: Panel, value = "1", replace = false) {
  const url = new URL(window.location.href);
  url.searchParams.set(panel, value);
  const layer = replace ? window.history.state?.pictureLayer : panel;
  const before = window.history.state?.pictureDepth ?? 0;
  const depth = replace ? before : panel === "gallery" ? 1 : before + 1;
  window.history[replace ? "replaceState" : "pushState"]({ pictureLayer: layer, pictureDepth: depth }, "", url);
}
export function openSourcePicture(key: string) {
  show("picture", key);
}
function dismiss(panel: Panel) {
  if (window.history.state?.pictureLayer === panel) return window.history.back();
  const url = new URL(window.location.href);
  url.searchParams.delete(panel);
  window.history.replaceState(null, "", url);
}

function preview(item: StudySource) {
  return item.kind === "object" ? "/imjin/" + item.key + "-thumb.webp" : item.src;
}

function Problem({id, note, group}: {id: number; note?:string; group?:string}) {
  const query = new URLSearchParams({question:String(id)});
  if (note) query.set("note",note);
  if (group) query.set("group",group);
  const {data, wait} = useResource<{exam: Exam; question: Question}>("/api/study/sources?" + query);
  if (!data) return wait;
  return <div className={styles.problem}>
    <QuestionWithTracking exam={data.exam} question={data.question} embedded hideRelatedNotes hideYouTubeInCard />
  </div>;
}

function Picture({item, items, select}: {item: StudySource; items: StudySource[]; select: (key:string) => void}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const inAtlas = pathname === "/notes/atlas";
  const object = item.kind === "object" ? materials[item.key as MaterialId] : null;
  const original = item.questionId && originalPaper(item.questionId);
  const group = item.questionId ? items.filter(i => i.questionId === item.questionId) : [];
  const comparisons = object && item.matches ? item.matches.flatMap(id => items.filter(i => i.key === String(id))) : [];
  const relatedQuestions = item.matches?.filter(id => !item.imageAppearances?.some(a => a.questionId === id));
  const [choice, setChoice] = useState(0);
  const exam = comparisons[choice];
  const photo = (i: StudySource) => <button className={styles.image} aria-label={i.title + " 확대"} onClick={() => show("zoom", i.key)}>
    <img src={i.src} alt={i.kind === "object" ? materials[i.key as MaterialId].alt : i.title} />
    <span>⤢ 확대</span>
  </button>;
  return <div className={styles.reader}>
    <div className={styles.spread}>
      <div>{photo(item)}
        {item.photo && <p className={styles.credit}>{item.photo.credit} · <a href={item.photo.source} target="_blank" rel="noreferrer">원본 및 출처 ↗</a> · <a href={item.photo.licenseUrl} target="_blank" rel="noreferrer">{item.photo.license}</a></p>}
        {object && <p className={styles.credit}>{object.collection} · {object.credit} · <a href={object.source} target="_blank" rel="noreferrer">사진 출처 ↗</a> · <a href={object.license.url} target="_blank" rel="noreferrer">{object.license.label}</a></p>}
      </div>
      <div className={styles.details}>
        <small>{sourceKinds[item.kind]}{item.related && " · 단원 참고"}</small>
        {item.photo ? <>
          <strong>{item.caption}</strong>
          <p>{item.photo.detail}</p>
        </> : object ? <>
          <strong>{object.prompt}</strong>
          <p>{object.detail}</p>
          <p className={styles.caution}>{object.caution}</p>
          <a href={object.info} target="_blank" rel="noreferrer">관련 기관 해설 ↗</a>
        </> : <p>{item.caption}</p>}
        {!!item.imageAppearances?.length && <section className={styles.appearances}>
          <h3>실제 이미지 출제</h3>
          {item.imageAppearances.map(appearance => <button key={`${appearance.questionId}-${appearance.choice ?? 0}`} className={styles.appearanceLink} onClick={() => show("solve", String(appearance.questionId))}>
            <span>{imageAppearanceLabel(appearance)}{appearance.sameType && <small>같은 유형·유적</small>}</span>
            <span aria-hidden="true">→</span>
          </button>)}
        </section>}
        {item.photo && !!relatedQuestions?.length && <section className={styles.appearances}>
          <h3>관련 기출</h3>
          {relatedQuestions.map(id => <button key={id} className={styles.appearanceLink} onClick={() => show("solve", String(id))}>
            {examLabel(id)} 풀기 <span aria-hidden="true">→</span>
          </button>)}
        </section>}
        {group.length > 1 && <div className={styles.group} aria-label="같은 문제의 자료">
          {group.map(i => <button key={i.key} aria-pressed={i.key===item.key} onClick={() => select(i.key)}>
            <img src={i.src} alt="" />{i.choice ? "선택지 " + i.choice : "지문"}
          </button>)}
        </div>}
        {item.questionId && <button className={styles.primary} onClick={() => show("solve", String(item.questionId))}>{examLabel(item.questionId)} 풀기 →</button>}
        {original && <a href={original} target="_blank" rel="noreferrer">국사편찬위원회 출제 · 시험지 자료실 ↗</a>}
        {item.kind==="paper" && <p>선택지가 함께 실린 문제지입니다. 전체 이미지를 확대해 읽어 보세요.</p>}
      </div>
    </div>
    {item.units?.some(unit=>pathname !== "/notes/"+unit.id) && <div className={styles.unitLinks}>
      {item.units.map(n => <div key={n.id}>
        <strong>{n.title}</strong>
        {pathname !== "/notes/" + n.id && <Link href={inAtlas ? backToNote(params) : "/notes/" + n.id}>요약노트 원문 보기 →</Link>}
        {!inAtlas && <Link href={atlasHref(n.id, params)}>역사 지도 →</Link>}
      </div>)}
    </div>}
    {exam && <div className={styles.match}>
      <h3>함께 볼 기출 자료</h3>
      <div className={styles.tabs}>{comparisons.map((q,i)=><button key={q.key} aria-pressed={i===choice} onClick={()=>setChoice(i)}>{q.title}</button>)}</div>
      <div className={styles.spread}>
        {photo(exam)}
        <div className={styles.details}><h3>{exam.caption}</h3>
          <p>시험에서 어떤 단서를 사용했는지 비교해 보세요.</p>
          <button className={styles.primary} onClick={()=>show("solve",exam.key)}>{exam.title} 풀기 →</button>
        </div>
      </div>
    </div>}
  </div>;
}

function SourceDialog({label, close, zoom, children}: {
  label:string; close:()=>void; zoom?:StudySource; children:React.ReactNode;
}) {
  const {dialog, mounted} = useLessonDialog();
  return <dialog className={styles.dialog} ref={dialog} aria-label={label}
    onCancel={e=>{e.preventDefault(); if (!zoom) close();}}
    onClick={e=>{if (e.target===e.currentTarget) close();}}>
    {children}
    {mounted && zoom && <PassageViewer dialogOnly src={zoom.src} label={zoom.title} onClose={()=>dismiss("zoom")}/>}
  </dialog>;
}

function Gallery({items:scoped, title, note, group, wait, mode, event}: Props & {items?:StudySource[]; wait:React.ReactNode}) {
  const params = useSearchParams();
  const inline = mode === "lesson";
  const library = mode === "all";
  const focused = note === KINGS_NOTE || (!!note && note!==IMJIN_NOTE && !!(event || group));
  const [kind, setKind] = useState<Kind>("all");
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(24);
  const [wholeUnit, setWholeUnit] = useState(false);
  const unit = useResource<StudySource[]>(note && wholeUnit ? "/api/study/sources?note=" + note : "");
  const items = wholeUnit ? unit.data : scoped;
  const [papers, setPapers] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const selected = items?.find(i => i.key === params.get("picture") && i.kind !== "note");
  const zoom = items?.find(i => i.key === params.get("zoom") && i.kind !== "note");
  const solve = Number(params.get("solve"));
  const solving = !!selected && !!solve && canOpenSourceQuestion(selected, solve);
  const panel = solving ? "solve" : selected ? "picture" : "gallery";
  const close = () => dismiss(panel);
  const {available, hasRelated, fallback} = sourceSelection(items ?? [], papers, library || wholeUnit || (!focused && note!==IMJIN_NOTE));
  const showScope = inline && !!title && (wholeUnit || (hasRelated && !fallback));
  const showTools = library || available.length>8;
  const scopeTitle = wholeUnit || !title ? "단원 전체" : title.replace(/\s*\(시작 연대는 [^)]+\)$/, "");
  const heading = papers ? "기출 원문" : "사료 모아보기";
  const compact = (s:string) => s.toLowerCase().replace(/\s+/g,"");
  const search = compact(query);
  const results = available.filter(i => !search ||
    compact([i.title, i.caption, i.keywords, i.photo?.detail, i.questionId, i.imageAppearances?.map(imageAppearanceLabel).join(" "), i.units?.map(n=>n.title).join(" "), sourceKinds[i.kind]].join(" ")).includes(search));
  const filtered = results.filter(i => kind==="all" || i.kind===kind);
  const pos = filtered.findIndex(i => i.key===selected?.key);
  const choose = (key:string) => show("picture", key, !!selected);
  useEffect(() => { detail.current?.scrollTo(0,0); }, [selected, solving]);
  function reset() {
    setCount(24);
    if (!inline) list.current?.scrollTo(0,0);
  }
  function closeAll() {
    const {pictureLayer, pictureDepth} = window.history.state ?? {};
    if (pictureLayer === panel && pictureDepth > 0) return window.history.go(-pictureDepth);
    // A shared picture link may not have a corresponding browser history entry.
    const url = new URL(window.location.href);
    for(const key of ["picture","solve","zoom"]) url.searchParams.delete(key);
    if (!inline) url.searchParams.delete("gallery");
    window.history.replaceState(null,"",url);
  }
  const collection = <div className={inline ? styles.collection : styles.list} ref={list} hidden={!inline && !!selected}>
    {!items && !wholeUnit ? wait : <>
      {(showTools || title || available.length>1) && <div className={styles.filters}>
        {inline && <h2>{scopeTitle}{items && <small>{available.length}점</small>}</h2>}
        {showTools && <input type="search" aria-label={papers ? "기출 검색" : "사료 검색"}
          placeholder={papers ? "회차, 문항, 키워드 검색" : "자료 검색"} value={query} onChange={e=>{setQuery(e.target.value);reset();}} />}
        {showScope && <label><input type="checkbox" checked={wholeUnit}
          onChange={e=>{setWholeUnit(e.target.checked);setQuery("");setKind("all");reset();}}/> 단원 전체 보기</label>}
      </div>}
      {showTools && new Set(available.map(i=>i.kind)).size>1 &&
        <div className={styles.tabs} aria-label="자료 유형">
          {(["all", ...Object.keys(sourceKinds)] as Kind[]).map(k=>{
            const len=k==="all" ? results.length : results.filter(i=>i.kind===k).length;
            if (k!=="all" && !available.some(i=>i.kind===k)) return null;
            return <button key={k} aria-pressed={kind===k} onClick={()=>{setKind(k);reset();}}>
              {k==="all"?"전체":sourceKinds[k]} <span>{len}</span>
            </button>;
          })}
        </div>}
      {fallback && <p className={styles.hint}>이 주제에 연결된 사진이 없어 같은 단원의 자료를 보여 드립니다.</p>}
      {!items ? unit.wait : filtered.length ? <div className={styles.grid}>
        {filtered.slice(0,count).map(item=><button className={styles.card} key={item.key} onClick={()=>choose(item.key)}
          aria-haspopup="dialog">
          <img src={preview(item)} loading="lazy" alt="" />
          <span><small>{sourceKinds[item.kind]}</small><strong>{item.title}</strong>
            {(!inline || item.kind!=="note") && <span>{item.caption}</span>}
            {!!item.imageAppearances?.length && <small className={styles.appearanceBadge}>이미지 출제 · {examLabel(item.imageAppearances[0].questionId)}{new Set(item.imageAppearances.map(a => a.questionId)).size > 1 ? ` 외 ${new Set(item.imageAppearances.map(a => a.questionId)).size - 1}문항` : ""}</small>}
          </span>
        </button>)}
      </div> : <p className={styles.hint}>{available.length ? "검색 조건에 맞는 자료가 없습니다." : "아직 등록된 자료가 없습니다."}</p>}
      {filtered.length>count && <button className={styles.more} onClick={()=>setCount(count+24)}>더 보기 · {count} / {filtered.length}</button>}
    </>}
  </div>;

  const dialogTitle = solving ? examLabel(solve) + " 기출 풀이" : selected?.title ?? heading;
  return <>
    {inline && collection}
    {(library || selected) && <SourceDialog label={dialogTitle} close={close} zoom={zoom}>
      <div className={styles.head}>
        {(solving || (library && selected)) && <button className={styles.back} onClick={close}>{solving ? "‹ 자료" : "‹ 목록"}</button>}
        <div><h2>{dialogTitle}</h2></div>
        {library && !selected && items?.some(isExamScan) && <button className={styles.switch} onClick={()=>{
          setPapers(!papers); setQuery(""); setKind("all"); reset();
        }}>{papers ? "‹ 사료로 돌아가기" : "기출 원문 보기 ›"}</button>}
        <button className={styles.close} aria-label={selected ? "상세 보기 닫기" : "사료 모음 닫기"} onClick={closeAll}>×</button>
      </div>
      {library && collection}
      {selected && <div ref={detail} className={styles.list}>
        {solving ? <Problem key={solve} id={solve} note={note} group={wholeUnit ? undefined : group}/> : <Picture key={selected.key} item={selected} items={items!} select={choose} />}
      </div>}
      {selected && !solving && pos>=0 && filtered.length>1 && <div className={styles.bottom}>
        <button disabled={!pos} onClick={()=>choose(filtered[pos-1].key)}>‹ 이전 자료</button>
        <span>{pos+1} / {filtered.length}</span>
        <button disabled={pos===filtered.length-1} onClick={()=>choose(filtered[pos+1].key)}>다음 자료 ›</button>
      </div>}
    </SourceDialog>}
  </>;
}

function Shelf(props:Props) {
  const {note, event, group, mode} = props;
  const params = useSearchParams();
  const opened = params.get("gallery") === "1" || params.has("picture");
  const query = new URLSearchParams({note:note ?? "", event:event ?? ""});
  if (group) query.set("group",group);
  const url = "/api/study/sources?" + query;
  const {data, wait} = useResource<StudySource[]>(!props.comicSources && (opened || mode==="atlas" || mode==="lesson") ? url : "");
  const gallery = <Gallery key={url} {...props} items={props.comicSources ?? data} wait={wait}/>;
  if (mode === "lesson" || mode === "material") return gallery;
  if (mode === "atlas") {
    const related = data?.filter(i => isVisualSource(i) && i.kind!=="object" && !i.related).slice(0,3);
    return <>
      {!!related?.length && <div className={styles.preview}>
        {related.map(item=><button key={item.key} aria-haspopup="dialog" onClick={()=>openSourcePicture(item.key)}>
          <img src={preview(item)} alt=""/><span>{item.title}</span>
        </button>)}
      </div>}
      {opened && gallery}
    </>;
  }
  return <div className={styles.all}>
    <button className={styles.open} aria-haspopup="dialog" onClick={()=>show("gallery")}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="M3 17l5-5 4 4 4-6 5 6"/>
      </svg>
      <span>전체 사료 모아보기</span><span aria-hidden="true">→</span>
    </button>
    {opened && gallery}
  </div>;
}

export default function SourceGallery(props:Props) {
  return <Suspense fallback={null}><Shelf {...props}/></Suspense>;
}
