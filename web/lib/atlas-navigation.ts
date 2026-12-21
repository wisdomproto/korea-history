import { HISTORY_EVENTS, HISTORY_PERIODS, type HistoryEvent, type HistoryPeriod } from "./history-events";
import { PERIOD_RANGES } from "./history-periods";

export const LAST_ATLAS = "gcnote.notes.last-atlas.v1";
type Params = Pick<URLSearchParams, "get">;
// Start with the topic of the note, even if its background covers earlier events.
const firstEvent: Record<string, string> = {
  "s1-01": "neolithic", "s1-02": "n102-1", "s1-03": "wiman", "s1-04": "gwanggaeto",
  "s1-07": "silla-unification", "s1-08": "n107-889", "s1-09": "balhae",
  "s1-11": "jangsu", "s1-12": "seokguram", "s1-13": "seokguram",
  "s2-01": "salsu", "s2-02": "goryeo", "s2-03": "goryeo", "s2-04": "n203-1104",
  "s2-06": "military", "s2-07": "n203-940", "s2-08": "n208-920", "s2-09": "military",
  "s3-01": "joseon", "s3-02": "hangeul", "s3-03": "n303-1498", "s3-04": "gyeongguk",
  "s3-07": "n303-1498", "s3-09": "byungja", "s3-10": "n301-1391", "s3-11": "daedong",
  "s3-14": "n307-1543", "s3-16": "n307-1575", "s3-19": "n319-1401", "s3-15": "hangeul", "s4-01": "gyunyeok", "s4-02": "imsl",
  "s4-05": "hwaseong", "s5-01": "ganghwa-treaty", "s5-02": "gapsin", "s5-03": "donghak",
  "s5-04": "empire", "s5-05": "n503-1883", "s6-02": "n504-1910", "s6-03": "march-first",
  "s6-04": "n604-1917", "s6-06": "n606-1926-1", "s6-07": "gwangju", "s6-08": "n608-1920-b", "s6-09": "n605-1927",
  "s6-10": "bongodong", "s6-11": "n611-1935", "s6-12": "n612-1940", "s6-14": "n614-1921",
  "s6-17": "provisional", "s7-01": "liberation", "s7-03": "n703-1946-1", "s7-04": "election",
  "s7-05": "n704-1948-8", "s7-07": "april", "s7-08": "april", "s7-09": "n709-1963-1",
  "s7-10": "n710-1972-2", "s7-11": "may", "s7-12": "june", "s7-14": "summit",
};

const byId = new Map(HISTORY_EVENTS.map(e => [e.id, e]));
const byNote = new Map<string, HistoryEvent[]>();
for (const event of HISTORY_EVENTS) {
  for (const id of event.notes) {
    if (!byNote.has(id)) byNote.set(id, []);
    byNote.get(id)!.push(event);
  }
}

export const eventById = (id?: string | null) => id ? byId.get(id) : undefined;
export const noteEvents = (id: string) => byNote.get(id) ?? [];

export interface AtlasUnit {
  id: string;
  title: string;
  sectionId: string;
  period: HistoryPeriod;
  year: number;
  dated: boolean;
  summary: string;
  passages?: Record<string, string>;
  keywords: string[];
}

export function noteTarget(id: string, eventId?: string | null) {
  const linked = noteEvents(id);
  const event = linked.find(e => e.id === eventId) ?? linked.find(e => e.id === firstEvent[id]) ?? linked[0];
  if (event) return { event, year: event.year, period: event.period, dated: true };
  // Unknown/new notes must not borrow an event belonging to another unit.
  const era = {s1:"삼국",s2:"고려",s3:"조선 전기",s4:"조선 후기",s5:"근대",s6:"근대",s7:"현대"}[id.split("-")[0]] as HistoryPeriod | undefined;
  const period = era ?? "선사·고조선";
  return { period, year: PERIOD_RANGES[period][0], dated: false };
}

export function sectionAtlasHref(section: string) {
  const id = { s1:"s1-01",s2:"s2-02",s3:"s3-01",s4:"s4-01",s5:"s5-01",s6:"s6-01",s7:"s7-01" }[section];
  return id ? atlasHref(id) : "/notes/atlas";
}

export function noteHref(id: string, event?: HistoryEvent, year?: number, tab?: string, source?: number | null) {
  const base = "/notes/" + encodeURIComponent(id);
  const params = new URLSearchParams();
  if (event && event.notes.includes(id)) params.set("event", event.id);
  if (year && year !== noteTarget(id, event?.id).year) params.set("atlasYear", String(year));
  if (tab === "source") {
    params.set("atlasTab", "source");
    if (source) params.set("atlasSource", String(source));
  }
  return base + (params.size ? "?" + params : "");
}

export function backToNote(params: Params) {
  const event = eventById(params.get("event"));
  const id = params.get("note") ?? event?.notes[0];
  return id && /^s[1-7]-\d{2}$/.test(id)
    ? noteHref(id, event, Number(params.get("year")), params.get("tab") ?? "", Number(params.get("source"))) : "/notes";
}

export function atlasHref(id: string, params?: Params, forced?: string) {
  const {event, period, year} = noteTarget(id, forced ?? params?.get("event"));
  const override = !forced && Number(params?.get("atlasYear"));
  const out = new URLSearchParams({ note: id, year: String(override || year), period });
  if (event) out.set("event", event.id);
  if (!forced && params?.get("atlasTab") === "source") {
    out.set("tab", "source");
    const source = params.get("atlasSource");
    if (source) out.set("source", source);
  }
  return "/notes/atlas?" + out;
}

// Start a different chapter at its own event. Only the way back to the exam
// survives a chapter change, never a source, year or quiz from another lesson.
export function atlasChapterHref(id: string, params: Params, eventId?: string) {
  const resume = eventId && eventId === params.get("event") && eventById(eventId)?.notes.includes(id);
  const href = resume ? atlasHref(id, params) : atlasHref(id, undefined, eventId);
  return withExamReturn(href, params);
}

export function withExamReturn(href: string, params: Params) {
  const question = Number(params.get("fromExam"));
  const exam = params.get("returnExam") ?? (question ? String(Math.floor(question / 1000)) : "");
  const number = params.get("returnQuestion") ?? (question ? String(question % 1000) : "");
  if (!/^\d{1,3}$/.test(exam) || !/^\d{1,2}$/.test(number)) return href;
  return href + (href.includes("?") ? "&" : "?") + "returnExam=" + exam + "&returnQuestion=" + number +
    (params.get("fromStudy")==="1" ? "&fromStudy=1" : "");
}

export interface AtlasPoint {
  unit: AtlasUnit;
  event?: HistoryEvent;
  year: number;
  period: HistoryPeriod;
}

// Shared events get one entry per note. Topic-only notes have an era but no dated pin.
export function atlasPoints(units: AtlasUnit[]): AtlasPoint[] {
  return units.flatMap<AtlasPoint>(unit => {
    const children = noteEvents(unit.id);
    if (children.length) return children.map(event => ({ unit, event, year: event.year, period: event.period }));
    return unit.dated ? [{ unit, year: unit.year, period: unit.period }] : [];
  }).sort((a,b) => a.year - b.year);
}

export function nearestPoint(points: AtlasPoint[], year: number, selected?: string) {
  const within = points.filter(p => {
    const [a,b] = PERIOD_RANGES[p.period];
    return year >= a && year <= b;
  });
  // A year-only link should land in a dedicated lesson before a survey.
  // A user's current note takes precedence over both.
  const priority = (p: AtlasPoint) => (p.unit.id === selected ? 4 : 0) +
    (p.unit.year === p.year ? 1 : 0) + (p.event?.id === firstEvent[p.unit.id] ? 1 : 0);
  return (within.length ? within : points).reduce<AtlasPoint | undefined>((best,p) => {
    const delta = Math.abs(p.year - year) - (best ? Math.abs(best.year - year) : Infinity);
    return delta < 0 || (delta === 0 && best && priority(p) > priority(best)) ? p : best;
  }, undefined);
}

export function resolveAtlas(units: AtlasUnit[], params: Params) {
  const selected = eventById(params.get("event"));
  const period = HISTORY_PERIODS.find(p => p === params.get("period"));
  const explicit = units.find(n => n.id === params.get("note"));
  const value = Number(params.get("year"));
  const hasYear = Number.isInteger(value) && value !== 0 && value >= -10000 && value <= 2026;
  const dated = !explicit && !selected && hasYear
    ? nearestPoint(atlasPoints(units).filter(p => !period || p.period === period), value) : undefined;
  const unit = explicit ?? units.find(n => n.id === selected?.notes[0]) ?? dated?.unit ??
    units.find(n => n.period === period) ?? units[0];
  const target = noteTarget(unit.id, selected?.id ?? dated?.event?.id);
  // A stale event or period from another note must never win over an explicit note link.
  const conflict = explicit && ((selected && !selected.notes.includes(explicit.id)) ||
    (period && period !== target.period));
  const year = hasYear && !conflict ? value : target.year;
  return { unit, event: target.event, year, period: params.get("period") === "전체" ? "전체" : target.period };
}
