import assert from "node:assert/strict";
import test from "node:test";
import { statSync } from "node:fs";
import { withMissingChoices } from "../lib/exam-choice-sources";
import { studySourceResponse as GET } from "../lib/study-source-response";
import { atlasChapterHref, atlasHref, atlasPoints, backToNote, nearestPoint, noteEvents, resolveAtlas, withExamReturn } from "../lib/atlas-navigation";
import { getLesson } from "../lib/note-lesson";
import { lessonLinks } from "../lib/lesson-links";
import { getAtlasUnits } from "../lib/atlas-units";
import { getAllExams } from "../lib/data";
import { HISTORY_EVENTS } from "../lib/history-events";
import { historyRelevance } from "../lib/history-relevance";
import { getNoteById, getNotesIndex, getRelatedNotesForQuestions } from "../lib/notes";
import { visualQuestions } from "../lib/note-questions";
import { getStudyNote, getStudyNotesIndex } from "../lib/imjin-data";
import { getStudyPractice, getStudySources, noteImages } from "../lib/study-sources";
import { imjinSources, objectComparisons } from "../lib/imjin-sources";
import { isVisualSource, sourceSelection, type StudySource } from "../lib/source-types";

const units = getAtlasUnits();
const points = atlasPoints(units);
const exams = getAllExams().flatMap(e => e.questions);
const local = (path: string) => new URL(path, "http://localhost");
const api = (query: string) => GET(new Request(local("/api/study/sources?" + query)));

test("Map and note share the selected date and exam, changing chapters clears the old selection", () => {
  const page = new URLSearchParams("event=neolithic&atlasYear=-7999&fromExam=81036&fromStudy=1");
  const same = local(atlasChapterHref("s1-01",page,"neolithic")).searchParams;
  assert.equal(resolveAtlas(units,same).year,-7999);
  assert.equal(same.get("returnExam"),"81");
  assert.equal(same.get("returnQuestion"),"36");
  const next = local(atlasChapterHref("s3-08",same)).searchParams;
  assert.ok(noteEvents("s3-08").some(e => e.id === next.get("event")));
  assert.notEqual(next.get("year"),"-7999");
  const note = local(withExamReturn(backToNote(next),next)).searchParams;
  assert.equal(note.get("returnQuestion"),"36");
  assert.equal(note.get("fromStudy"),"1");
});

test("Atlas counts match distinct practice questions for each incident", async () => {
  const counts = await api("counts=1&note=s1-01").json();
  const { links } = getLesson(getNoteById("s1-01")!);
  assert.ok(counts.neolithic > 0);
  for (const event of noteEvents("s1-01")) {
    assert.equal(counts[event.id],lessonLinks(links,{event:event.id}).length);
  }
  assert.equal(api("counts=1").status,404);
});

test("81회 36번 opens the Korean National Association event, not a distractor or the default year", () => {
  const q = exams.find(q => q.id === 81036)!;
  const candidates = getRelatedNotesForQuestions([q.id])[q.id].flatMap(n => noteEvents(n.id));
  const matches = candidates.filter(e => historyRelevance(e, q) > 0);
  assert.deepEqual([...new Set(matches.map(e => e.id))], ["n602-1909"]);
  const entry = resolveAtlas(units, local(atlasHref("s6-02", undefined, matches[0].id)).searchParams);
  assert.equal(entry.year, 1909);
  assert.equal(entry.event?.place?.label, "샌프란시스코");
});

test("Every note and each of its events keeps the same parent on the round trip", () => {
  assert.deepEqual(units.map(n => n.id), getNotesIndex().map(n => n.id));
  assert.ok(units.length >= 87);
  for (const unit of units) {
    assert.ok(unit.title && unit.summary, unit.id);
    const initial = resolveAtlas(units, local(atlasHref(unit.id)).searchParams);
    assert.equal(initial.unit.id, unit.id);
    assert.equal(initial.year, unit.year);
    assert.equal(initial.period, unit.period);
    for (const event of [undefined, ...noteEvents(unit.id)]) {
      const params = local(atlasHref(unit.id, undefined, event?.id)).searchParams;
      params.set("tab", "source");
      params.set("source", "74021");
      const hit = resolveAtlas(units, params);
      if (event) assert.equal(hit.event?.id, event.id);
      const link = local(backToNote(params));
      assert.equal(link.pathname, "/notes/" + unit.id);
      assert.deepEqual(local(atlasHref(unit.id, link.searchParams)).searchParams, params);
    }
  }
  for (const event of HISTORY_EVENTS) {
    assert.equal(resolveAtlas(units, new URLSearchParams({event:event.id})).event?.id, event.id);
    for (const id of event.notes) assert.ok(points.some(p => p.event === event && p.unit.id === id));
  }
});

test("Shared dates preserve the selected note and year-only links prioritize the dedicated lesson", () => {
  const stale = resolveAtlas(units, new URLSearchParams("note=s1-13&event=imjin&year=1592"));
  assert.equal(stale.event?.id, "seokguram");
  assert.equal(stale.year, 751);
  for (const id of ["s1-07","s1-12","s1-13"]) assert.equal(nearestPoint(points,751,id)?.unit.id, id);
  const army = resolveAtlas(units, new URLSearchParams("year=1104"));
  assert.equal(army.unit.id, "s2-04");
  assert.equal(army.period, "고려");
  assert.match(army.event!.title, /별무반 편성/);
  assert.ok(points.every(p => p.unit.dated));
  const broad = resolveAtlas(units, new URLSearchParams("note=s2-08"));
  assert.match(broad.event!.title, /흑창/);
  assert.equal(broad.period, "고려");
  assert.equal(broad.unit.dated, true);
});

test("All notes have a sorted chronology with valid dates, locations and unique deep links", () => {
  assert.equal(new Set(HISTORY_EVENTS.map(e => e.id)).size, HISTORY_EVENTS.length);
  for (const event of HISTORY_EVENTS) {
    assert.ok(event.title && event.notes.length && event.year !== 0, event.id);
    assert.equal(new Set(event.notes).size, event.notes.length);
    if (event.place) {
      assert.ok(event.place.label && Math.abs(event.place.lat) <= 90 && Math.abs(event.place.lon) <= 180, event.id);
    }
  }
  for (const unit of units) {
    const entries = noteEvents(unit.id);
    assert.ok(entries.length && entries.some(e => e.place), unit.id);
    assert.ok(Object.keys(unit.passages ?? {}).length, unit.id);
    assert.deepEqual(entries, [...entries].sort((a,b)=>a.year-b.year), unit.id);
  }
  assert.match(units.find(n=>n.id==="s7-12")!.passages!["n712-1987-4"], /10월 27일/);
  assert.equal(noteEvents("s3-08").length, 5);
  assert.deepEqual(noteEvents("s3-03").filter(e=>e.title.includes("사화")).map(e=>e.year), [1498,1504,1519,1545]);
  assert.deepEqual(noteEvents("s1-04").filter(e=>e.year===475).map(e=>e.place?.label), ["한성(서울)","공주(웅진)"]);
  assert.equal(noteEvents("s1-01")[0].dateLabel, "구석기");
});

test("Explicit years in the text of each note are covered by its own timeline", () => {
  const missing: string[] = [];
  for (const unit of units) {
    const years = new Set(noteEvents(unit.id).map(e => Math.abs(e.year)));
    const text = getNoteById(unit.id)!.content
      .replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)>/gi,"")
      .replace(/<[^>]*>/g," ").replace(/\s+/g," ")
      // Durations in the law and tax tables, not dates in the common era.
      .replace(/조선 500년 통치|숙종\s*\(100년\)/g,"");
    for (const [,year] of text.matchAll(/(?<![\d~·.])([1-9]\d{2,3})년(?!대|간|경|에 걸쳐)/g)) {
      if (!years.has(Number(year))) missing.push(unit.id + " " + year);
    }
  }
  assert.deepEqual([...new Set(missing)], []);
});

test("Same-year events are in historical order with their own map points and note passages", () => {
  const check = (id: string, year: number, terms: RegExp[]) => {
    const events = noteEvents(id).filter(e => e.year === year);
    let index = -1;
    for (const term of terms) {
      const next = events.findIndex(e=>term.test(e.title));
      assert.ok(next > index, String(term));
      index = next;
    }
  };
  check("s5-03",1894,[/고부/,/황토현/,/전주 화약/,/제1차 갑오/,/우금치/]);
  check("s7-04",1948,[/4·3/,/남북 협상/,/5·10 총선거/,/국회 개원/,/헌법 공포/,/대한민국 정부/]);
  check("s7-12",1987,[/박종철/,/호헌/,/이한열/,/6월 민주/,/6·29/,/개헌/]);
  check("s7-06",1950,[/발발/,/서울 점령/,/인천 상륙/,/서울 수복/,/평양/,/흥남/]);
  const landing = noteEvents("s7-06").find(e => e.title.includes("인천 상륙"))!;
  assert.equal(landing.place?.label, "인천");
  assert.match(units.find(n=>n.id==="s7-06")!.passages![landing.id], /인천상륙작전/);
});

test("The full library includes each exam scan, illustrated option and embedded note image once", () => {
  const all = getStudySources();
  assert.equal(new Set(all.map(i => i.src)).size, all.length);
  assert.equal(new Set(all.map(i => i.key)).size, all.length);
  assert.deepEqual(all.filter(i => i.questionId && !i.units?.length).map(i=>i.key), []);
  const scans = exams.flatMap(q => [q.imageUrl, ...(q.choiceImages ?? [])]).filter(Boolean);
  assert.deepEqual(new Set(all.filter(i => i.questionId).map(i => i.src)), new Set(scans));
  const embedded = units.flatMap(unit => noteImages(getNoteById(unit.id)!).map(i => i.src));
  assert.deepEqual(new Set(all.filter(i => i.kind === "note").map(i => i.src)), new Set(embedded));
  const assigned = new Set(Object.values(visualQuestions).flat());
  assert.deepEqual(exams.filter(q => q.choiceImages?.some(Boolean) && !assigned.has(q.id)).map(q => q.id), []);
});

test("Source photos have local files, attribution and valid practice links", () => {
  const photos = getStudySources().filter(i => i.photo);
  assert.ok(photos.length > 0);
  for (const item of photos) {
    assert.match(item.src, /^(?:\/heritage\/[a-z0-9-]+\.jpg|\/history-plates\/\d+\.webp)$/);
    assert.ok(statSync("public" + item.src).size > 0, item.key);
    assert.ok(item.photo!.credit && item.photo!.detail && item.photo!.license);
    assert.match(item.photo!.source, /^https:\/\/(?:commons\.wikimedia\.org\/wiki\/File:|www\.heritage\.go\.kr\/heri\/cul\/culSelectDetail\.do|ko\.wikipedia\.org\/wiki\/)/);
    assert.match(item.photo!.licenseUrl, /^https:\/\//);
    for (const id of item.matches ?? []) assert.ok(exams.some(q => q.id === id), String(id));
  }
  for (const unit of units) {
    const visuals = sourceSelection(getStudySources(unit.id), false, false).available;
    assert.ok(visuals.every(i => !["note", "passage", "paper"].includes(i.kind)), unit.id);
  }
});

test("Neolithic artifacts open separately from question scans, even for a narrower card or a missing photo", () => {
  const items = getStudySources("s1-01", "neolithic");
  const pictures = sourceSelection(items, false, false);
  assert.equal(pictures.fallback, false);
  assert.equal(pictures.available[0].key, "heritage-amsa-comb-pottery");
  assert.ok(pictures.available[0].matches?.includes(81001));
  assert.ok(pictures.available.some(i => i.caption.includes("복원")));
  assert.ok(sourceSelection(items, true, false).available.some(i => i.questionId === 81001));
  for (const extra of [false, true]) {
    assert.ok(sourceSelection(items, false, extra).available.every(isVisualSource));
    assert.ok(sourceSelection(items, true, extra).available.every(i => !isVisualSource(i)));
  }
  const dongsam = getStudySources("s1-01", "n101-bc8000", "부산 동삼동");
  const selected = sourceSelection(dongsam, false, false).available;
  assert.ok(selected.some(i => i.key === "heritage-dongsam-shell-mask"));
  assert.ok(!selected.some(i => i.title.includes("암사동")));
  const fallback = sourceSelection(items.map(i => ({...i, related: i.related || isVisualSource(i)})), false, false);
  assert.ok(fallback.fallback && fallback.available.every(i => i.related && isVisualSource(i)));
});

test("A question about different periods contributes only its relevant picture, preserving the other choices for comparison", () => {
  for (const event of [undefined, "bronze"]) {
    const items = getStudySources("s1-01", event);
    const options = items.filter(i => i.questionId === 68049 && i.kind === "choice");
    assert.equal(options.length, 5);
    assert.deepEqual(sourceSelection(options, false, true).available.map(i => i.choice), [3]);
  }
  const pottery = getStudySources("s1-01", "neolithic");
  assert.ok(!sourceSelection(pottery, false, true).available.some(i => i.questionId === 68049));
});

test("Exam shortcuts belong to the chosen unit, even for notes using the same map point", () => {
  const hansan = getStudySources("s3-08", "hansan");
  assert.deepEqual(sourceSelection(hansan, false, false).available.map(i=>i.key), ["guns", "diary"]);
  assert.ok(sourceSelection(hansan, false, true).available.some(i=>i.key==="pyongyang"));
  const available = new Set(exams.map(q => q.id));
  for (const [id, ids] of Object.entries(visualQuestions)) {
    assert.ok(units.some(n => n.id === id));
    for (const q of ids) assert.ok(available.has(q), String(q));
  }
  for (const unit of units) {
    const drills = getStudyPractice(unit.id);
    const allowed = new Set([...getNoteById(unit.id)!.relatedQuestionIds, ...visualQuestions[unit.id] ?? []]);
    assert.ok(drills.length > 0 && drills.every(q => allowed.has(q.id)), unit.title);
  }
  assert.notDeepEqual(getStudyPractice("s1-12","seokguram").map(q => q.id), getStudyPractice("s1-13","seokguram").map(q => q.id));
  const curated = getStudySources("s3-08","noryang").filter(i => !i.related);
  assert.equal(curated[0].key, "dispatch");
  for (const id of Object.keys(imjinSources)) assert.ok(curated.some(i => i.key === id), id);
  for (const id of Object.values(objectComparisons).flat()) assert.ok(curated.some(i => i.questionId === id));
  assert.ok(getStudyPractice("s3-08", "noryang").some(q => q.id === 74021));
});

test("Catalog exposes small image references, serves the original and rejects unknown notes and questions", async () => {
  const results = await api("note=s1-13").json() as StudySource[];
  assert.ok(results.every(i => !i.src.startsWith("data:")));
  const embedded = results.find(i => i.kind === "note");
  assert.ok(embedded);
  const response = GET(new Request(local(embedded.src)));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Content-Type") ?? "", /^image\//);
  assert.ok((await response.arrayBuffer()).byteLength);
  const full = await api("question=74021").json();
  assert.equal(full.question.id, 74021);
  assert.equal(full.exam.examNumber, 74);
  assert.equal(api("note=unknown").status, 404);
  assert.equal(api("note=s1-13&image=900").status, 404);
  assert.equal(api("question=-1").status, 404);
});

test("All choices are legible from text or an actual image and newer source data takes precedence", () => {
  for (const q of exams) {
    assert.equal(q.choices.length, 5);
    q.choices.forEach((text, i) => assert.ok(text || q.choiceImages?.[i], q.id + "-" + (i+1)));
  }
  for (const id of [41004, 41017, 42010, 60010]) {
    const q = exams.find(q => q.id === id)!;
    assert.equal(q.choiceImages?.length, 5);
    for (const src of q.choiceImages!) assert.ok(statSync("public" + src).size > 1000);
    const updated = {...q, choiceImages: ["existing.png"]};
    assert.equal(withMissingChoices(updated), updated);
  }
  assert.deepEqual(exams.find(q => q.id === 57032)?.choices, ["㉠","㉡","㉢","㉣","㉤"]);
});

test("Exam-to-note links and the displayed note counts use the same available question IDs", () => {
  const refs = getRelatedNotesForQuestions(exams.map(q => q.id));
  assert.deepEqual(exams.filter(q => !refs[q.id]?.length).map(q => q.id), []);
  const index = getStudyNotesIndex();
  const ids = new Set(exams.map(q => q.id));
  for (const note of index) {
    const expected = getNoteById(note.id)!.relatedQuestionIds.filter(q => ids.has(q));
    assert.equal(note.questionCount, expected.length);
  }
  assert.ok(getStudyNote("s1-13")!.relatedQuestionIds.includes(60010));
  assert.ok(refs[60010].some(n => n.id === "s1-13"));
  assert.ok(refs[74021].some(n => n.id === "s3-08"));
});

test("Early states show the two reviewed photos and no summary-note images", () => {
  const selected = sourceSelection(getStudySources("s1-02"), false, true).available;
  assert.deepEqual(selected.map(i => i.key), ["heritage-gaya-iron-ingots", "heritage-wunu-mountain"]);
  for (const [event, group, slug] of [
    ["n102-250", "변한", "gaya-iron-ingots"],
    ["n102-1-1", "고구려", "wunu-mountain"],
  ]) {
    const items = sourceSelection(getStudySources("s1-02", event, group), false, false).available;
    assert.deepEqual(items.map(i => i.key), ["heritage-" + slug]);
  }
});

test("Reviewed visual materials cover image-heavy and previously sparse units", () => {
  const expected: Record<string, string[]> = {
    "s1-04": ["plate-16", "plate-17", "plate-20", "plate-21", "heritage-bukhansan-stele"],
    "s1-05": ["plate-26", "plate-27", "heritage-daeseong-tombs"],
    "s1-09": ["plate-31", "plate-50", "heritage-balhae-capital"],
    "s1-11": ["plate-39", "heritage-general-tomb"],
    "s1-12": ["plate-43", "plate-47", "plate-53"],
    "s1-13": ["plate-55", "plate-56", "heritage-seokguram"],
    "s2-11": ["plate-168", "plate-80", "plate-166"],
    "s3-15": ["plate-97", "plate-100", "heritage-rain-gauge"],
    "s4-05": ["plate-111", "plate-112", "plate-116"],
    "s5-03": ["heritage-jeon-bongjun", "heritage-ugeumchi"],
    "s5-04": ["plate-120", "heritage-hwangudan-postcard", "heritage-russian-legation"],
    "s5-05": ["plate-126", "heritage-jejoongwon", "heritage-paichai-school"],
    "s6-10": ["plate-138", "plate-139"],
    "s7-16": ["plate-87", "heritage-suwon-hwaseong", "heritage-seokguram"],
  };
  for (const [id, keys] of Object.entries(expected)) {
    const visuals = sourceSelection(getStudySources(id), false, true).available;
    for (const key of keys) {
      const item = visuals.find(i => i.key === key);
      assert.ok(item?.photo, id + " " + key);
      assert.ok(!item.photo.license.includes("AI") && !item.photo.license.includes("자체 도식"));
    }
  }
  const scoped = sourceSelection(getStudySources("s1-13", "n113-650", "서산 마애삼존불"), false, false);
  assert.ok(scoped.available.some(i => i.key === "plate-38" && !i.related));
  assert.ok(!scoped.available.some(i => i.key === "plate-55"));
});

test("Reviewed image appearances link directly to the illustrated question and position", async () => {
  const sources = getStudySources();
  const source = (key: string) => sources.find(item => item.key === key)!;
  const shows = (key: string, id: number, choice?: number) =>
    source(key).imageAppearances?.some(a => a.questionId === id && a.choice === choice) ?? false;
  assert.ok(shows("plate-16", 81006, 3));
  assert.ok(shows("plate-16", 76004, 3));
  assert.ok(shows("plate-53", 72017));
  assert.ok(shows("plate-78", 80013));
  assert.ok(shows("plate-30", 43010, 1));
  assert.ok(!shows("plate-46", 43010, 1));
  assert.ok(shows("heritage-seokguram", 68010, 5));
  assert.ok(!shows("heritage-seokguram", 68010, 4));
  assert.ok(!shows("heritage-anti-appeasement-stele", 81028));
  assert.ok(!source("heritage-paichai-school").imageAppearances?.some(a => a.questionId === 49039));
  assert.equal(source("heritage-daeseong-tombs").imageAppearances?.find(a => a.questionId === 79004)?.sameType, true);
  const byId = new Map(exams.map(q => [q.id,q]));
  for (const item of sources) {
    for (const appearance of item.imageAppearances ?? []) {
      const q = byId.get(appearance.questionId);
      assert.ok(q, item.key);
      assert.ok(appearance.choice ? q.choiceImages?.[appearance.choice-1] || q.fullQuestionImage && q.imageUrl : q.imageUrl, item.key);
      assert.equal(api("question=" + appearance.questionId).status, 200);
    }
  }
  const scoped = await api("note=s1-04").json() as StudySource[];
  assert.ok(scoped.find(item => item.key === "plate-16")?.imageAppearances?.some(a => a.questionId === 81006));
  assert.equal((await api("note=s1-04&question=81006").json()).question.id, 81006);
});
