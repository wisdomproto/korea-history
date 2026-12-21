import type { Connection } from "./king-questions";
import type { Exam, Question } from "./types";

export type DrillQuestion = Question & { examNumber:number; exam:Exam };
export type LessonLink = {
  id:number; kind:Connection | "related"; event?:string; card?:string; choice?:number; term?:string;
  evidence?: "passage" | "text" | "image" | "context";
  hint?: string;
};
export type Card = { answer:string; clue:string; event?:string };
export type Topic = { title:string; cards:Card[] };
export type Lesson = { topics:Topic[]; links:LessonLink[]; questions:DrillQuestion[] };

// Only the graded explanation may identify a specific answer or distractor.
export function withEvidence<T extends Question>(q:T, link:LessonLink) {
  if (!link.evidence) return q;
  const source = link.evidence === "context" ? "연관 복습"
    : link.evidence === "passage" ? "지문 단서"
    : (link.kind === "trap" ? "오답 선지" : "정답 선지") + " " + "①②③④⑤"[(link.choice ?? 0)-1];
  const clue = [source + " · " + link.card, link.hint].filter(Boolean).join("\n");
  return {...q, explanation:[clue, q.explanation].filter(Boolean).join("\n\n")};
}

export function lessonLinks(links:LessonLink[], scope:{card?:string;event?:string}={}, kind?:LessonLink["kind"]) {
  const seen = new Set<number>();
  return links.filter(link=>{
    if (scope.card ? link.card!==scope.card : scope.event && link.event!==scope.event) return false;
    if ((kind && link.kind!==kind) || seen.has(link.id)) return false;
    seen.add(link.id);
    return true;
  });
}
