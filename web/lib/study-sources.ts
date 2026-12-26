import { getAllExams } from "./data";
import { getNoteById, getNotesIndex, type Note } from "./notes";
import { materials, relatedMaterials, type MaterialId } from "@/app/notes/imjin/materials";
import { imjinSources, objectComparisons } from "./imjin-sources";
import { IMJIN_NOTE, isImjinId } from "./imjin-links";
import { historyRelevance } from "./history-relevance";
import type { Question } from "./types";
import { eventById, noteTarget } from "./atlas-navigation";
import { examLabel, type StudySource } from "./source-types";
import { visualQuestions } from "./note-questions";
import { comparisons, KINGS_NOTE, reigns } from "./king-study";
import { eventLinks, kingLinks } from "./king-questions";
import { kingQuestion } from "./king-guides";
import { getLesson } from "./note-lesson";
import { withLessonArchive } from "./lesson-archive";
import { lessonLinks, withEvidence } from "./lesson-links";
import { comparable } from "./note-passages";
import { heritageSources } from "./heritage-photos";
import { withImageAppearances } from "./source-image-appearances";

export function noteImages(note: Note) {
  return [...note.content.matchAll(/<img\b[^>]*>/gi)].flatMap(([tag], index) => {
    const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (!src || !/^(data:image\/(?:jpeg|png|webp|gif);base64,|https:\/\/|\/(?!\/))/i.test(src)) return [];
    const title = /\balt\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] || note.title + " 그림 " + (index+1);
    return [{ src, title, index }];
  });
}

function noteRanker(note: Note) {
  const { period } = noteTarget(note.id);
  const keys = note.relatedKeywords.map(k => k.replace(/\s/g, "")).filter(k => k.length > 1).slice(0,12);
  return (q: Question) => {
    const direct = [q.content, q.passage, q.choices[q.correctAnswer - 1], q.explanation?.slice(0,120)].join(" ").replace(/\s/g,"");
    const tags = (q.keywords ?? []).map(k => k.replace(/\s/g,""));
    const score = keys.reduce((sum,k) => sum + (direct.includes(k) ? 3 : tags.includes(k) ? 1 : 0), 0);
    return score && q.era === period ? score + 2 : score;
  };
}

export function getStudySources(noteId?: string, eventId?: string, group?:string): StudySource[] {
  const notes = getNotesIndex().filter(n => !noteId || n.id === noteId).map(n => getNoteById(n.id)).filter((n): n is Note => !!n);
  if (!notes.length) return [];
  const entries = new Map<string, StudySource>();
  const push = (item: StudySource) => { if (!entries.has(item.src)) entries.set(item.src, item); };
  const child = eventById(eventId);
  const event = noteId && child?.notes.includes(noteId) ? child : undefined;
  const unit = noteId === IMJIN_NOTE;
  const topics = new Map<number, NonNullable<StudySource["units"]>>();
  const fallback = new Map<number, NonNullable<StudySource["units"]>>();
  const labels = new Map(notes.map(n => [n.id, {id:n.id, title:n.title.replace(/\uFE0F/g,"").trim()}]));
  const exams = getAllExams();
  const questionExams = noteId ? withLessonArchive(exams) : exams;
  const questions = new Map(questionExams.flatMap(exam => exam.questions.map(q => [q.id, q] as const)));
  const photos = heritageSources(labels, event, group).map(item => withImageAppearances(item, questions));
  const rank = new Map(notes.map(n => [n.id, noteRanker(n)]));
  for (const note of notes) {
    const label = labels.get(note.id)!;
    for (const id of visualQuestions[note.id] ?? []) topics.set(id, [...topics.get(id) ?? [], label]);
    for (const id of note.relatedQuestionIds) {
      fallback.set(id, [...fallback.get(id) ?? [], label]);
    }
    for (const {src, title, index} of noteImages(note)) {
      push({ key: note.id + "-" + index, kind: "note", noteId: note.id, src, title, caption: note.title });
    }
  }
  // These pictures are embedded in another lesson. Keep the original image
  // key so the same asset can be opened from both lessons without copying it.
  const shared: Record<string, [string, string[]][]> = {
    "s1-09": [["s1-12", ["발해 석등"]]],
    "s6-17": [["s6-03", ["3.1운동"]], ["s6-04", ["대한민국 임시정부"]]],
    "s7-16": [["s2-11", ["해인사 장경판전", "직지심체요절"]], ["s3-02", ["훈민정음 해례본"]]],
  };
  for (const [owner, titles] of noteId ? shared[noteId] ?? [] : []) {
    const source = getNoteById(owner);
    if (!source) continue;
    for (const {src, title, index} of noteImages(source)) {
      if (titles.includes(title)) push({key: owner + "-" + index, kind: "note", noteId: owner, src, title, caption: source.title});
    }
  }
  if (unit || !noteId) {
    const order = isImjinId(eventId ?? null) && event && event.id in relatedMaterials
      ? relatedMaterials[event.id as keyof typeof relatedMaterials] : [];
    for (const key of [...order, ...Object.keys(materials) as MaterialId[]]) {
      const object = materials[key];
      push({ key, kind: "object", noteId: IMJIN_NOTE, title: object.title, caption: object.type + " · " + object.date,
        related: order.length > 0 && !order.includes(key),
        src: "/imjin/" + key + ".jpg", matches: objectComparisons[key] });
    }
  }
  const images: { priority: number; item: StudySource }[] = [];
  // Keep the other options for comparison inside a question. A match on the
  // question alone doesn't tell us which of its five pictures belongs here.
  const illustrations = new Map<string, string>();
  if (noteId && noteId !== KINGS_NOTE) {
    for (const link of getLesson(notes[0]).links) {
      if (link.evidence !== "image" || !link.card || !link.choice) continue;
      if (group ? link.card !== group : event && link.event !== event.id) continue;
      illustrations.set(link.id + "-" + link.choice, link.card);
    }
    if (noteId === "s1-01" && (group ? group === "청동기" : !event || event.id === "bronze"))
      illustrations.set("68049-3", "청동기 민무늬 토기");
  }
  const imjinMatches = unit && event && !group
    ? new Set(lessonLinks(getLesson(notes[0]).links, {event:event.id}).map(l=>l.id))
    : undefined;
  for (const { questions } of questionExams) {
    for (const q of questions) {
      const id = q.id;
      const hint = imjinSources[id];
      const terms = [q.content, q.passage ?? "", ...(q.keywords ?? []), ...q.choices].join(" ").replace(/\s/g, "");
      const keyword = unit && /임진왜란|정유재란|학익진|한산도|조명연합|임란첩보|명량해전|전라좌수사|동래성|신립이|정문부|곽재우|탄금대|징비록|훈련도감|기유약조|행주산성|만인의총|노량해전|이순신|송상현|이치전투/.test(terms);
      if (noteId && !topics.has(id) && !fallback.has(id) && !keyword) continue;
      const primary = topics.has(id);
      const match = event && (unit ? imjinMatches?.has(id) || hint?.some(t => t === event.id) : historyRelevance(event, q) > 0);
      const ranked = primary ? [] : (fallback.get(id) ?? []).map(n => ({n, score:rank.get(n.id)!(q)}))
        .sort((a,b) => b.score - a.score);
      const score = unit ? 0 : ranked[0]?.score ?? 0;
      const priority = match ? 0 : primary ? 1 : score ? 2 + 1 / score : q.choiceImages?.some(Boolean) ? 4 : 5;
      const caption = hint?.[0] ?? q.content;
      const base = { caption, questionId: id, keywords: q.keywords?.join(" "), related: !primary && !match && (!!noteId || !!ranked.length),
        units: topics.get(id) ?? ranked.slice(0,3).map(({n}) => n) };
      if (q.imageUrl) images.push({ priority, item: { ...base, key: String(id), kind: q.fullQuestionImage ? "paper" : "passage",
        src: q.imageUrl, title: examLabel(id) } });
      q.choiceImages?.forEach((src, i) => {
        if (!src) return;
        const key = id + "-" + (i+1);
        const topic = illustrations.get(key);
        images.push({ priority, item: { ...base, key, kind: "choice", src, choice: i+1,
          related: !!noteId && !topic,
          title: topic ?? examLabel(id) + " · 선택지 " + (i+1),
          caption: topic ? examLabel(id) + " · 선택지 " + (i+1) : "같은 문제의 그림 비교하기" } });
      });
    }
  }
  if (noteId) images.sort((a,b) => a.priority - b.priority);
  for (const {item} of images) push(item);
  const catalog = [...entries.values()].map(i => {
    const item = i.kind === "object" ? withImageAppearances(i, questions) : i;
    const label = item.noteId && labels.get(item.noteId);
    return label ? {...item, units:[label]} : item;
  });
  if (noteId && noteId !== KINGS_NOTE && (group || (!unit && event))) {
    const {topics,links}=getLesson(notes[0]);
    const cards=topics.flatMap(t=>t.cards);
    const card=cards.find(c=>c.answer===group);
    const scope={event:event?.id,card:card?.answer};
    const matches=lessonLinks(links,scope);
    const order=new Map(matches.map((link,index)=>[link.id,index]));
    const terms=(card ? [card.answer] : [
      ...(event?.keywords??[]), ...cards.filter(c=>c.event===event?.id).map(c=>c.answer),
    ]).map(comparable).filter(k=>k.length>=2);
    const rank=(item:StudySource)=>{
      if (item.kind==="object") return item.related ? Infinity : -1;
      if (item.kind==="note" && terms.some(k=>comparable(item.title).includes(k))) return -1;
      const index=order.get(item.questionId??0);
      if (item.kind==="choice") return illustrations.has(item.key) ? (index ?? order.size)-0.5 : Infinity;
      return index ?? Infinity;
    };
    return [...photos, ...catalog.map(item=>({...item,related:!Number.isFinite(rank(item))})).sort((a,b)=>rank(a)-rank(b))];
  }
  if (noteId !== KINGS_NOTE) return [...photos, ...catalog];
  const selectedGroup = group && Object.hasOwn(reigns,group) ? reigns[group] :
    comparisons.find(item=>item.label===group)?.rows.map(row=>row[3]);
  const ids = selectedGroup ?? (event ? [event.id] : undefined);
  const matches = event && !selectedGroup ? eventLinks(event.id).links : kingLinks(selectedGroup);
  const order = new Map(matches.map(({id},index)=>[id,index]));
  const includes = (...events:string[])=>!ids || events.some(id=>ids.includes(id));
  const priority = (i: StudySource) => {
    if (i.kind === "choice" && !matches.some(m=>m.id===i.questionId && m.choice===i.choice)) return Infinity;
    if (i.kind === "note" && (
      !ids ||
      (i.title === "광개토대왕릉비" && includes("n104-414","gwanggaeto","n104-400","n104-391-b")) ||
      (i.title === "첨성대" && includes("n104-635","n104-632-b")) ||
      (i.title.includes("가야") && includes("n104-532","n104-562")) ||
      (i.title.includes("부흥") && includes("n104-670","n104-670-1","n104-674"))
    )) return -1;
    return order.get(i.questionId ?? 0) ?? Infinity;
  };
  return [...photos, ...catalog.map(item => ({...item, related: !Number.isFinite(priority(item))}))
    .sort((a,b) => priority(a) - priority(b))];
}

// Rank within the chosen note. A shared map location must not mix another note's drills into this one.
export function getStudyPractice(noteId: string, eventId?: string) {
  const note = getNoteById(noteId);
  if (!note) return [];
  const linked = eventById(eventId);
  const event = linked?.notes.includes(noteId) ? linked : undefined;
  if (noteId === KINGS_NOTE) {
    const links = event ? eventLinks(event.id).links : kingLinks();
    const byId = new Map(getAllExams().flatMap(({exam, questions}) =>
      questions.map(question => [question.id, { exam, question }] as const)));
    return links.flatMap(({id}) => {
      const item = byId.get(id);
      return item ? [{ ...kingQuestion(item.question), examNumber:item.exam.examNumber, exam:item.exam }] : [];
    });
  }
  const {links,questions}=getLesson(note);
  const byId=new Map(questions.map(q=>[q.id,q]));
  const matches=lessonLinks(links,{event:event?.id});
  if (noteId === IMJIN_NOTE) {
    // Keep the hand-picked map material first, then fill any available slots
    // from the same reviewed questions as the lesson.
    const featured=(id:number)=>!!imjinSources[id]?.some(t=>!event || t===event.id);
    matches.sort((a,b)=>Number(featured(b.id))-Number(featured(a.id)));
  }
  return matches.slice(0,8).map(l=>withEvidence(byId.get(l.id)!,l));
}
