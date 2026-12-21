import type { HistoryEvent } from "./history-events";
import type { Question } from "./types";

const normalize = (text: string) => text.replace(/\s/g, "");
const eraMatch = (period: HistoryEvent["period"], era: string) => {
  if (period.startsWith("조선")) return era.includes("조선");
  if (period === "삼국" || period === "남북국") return /삼국|남북국|고대|통일신라/.test(era);
  if (period === "선사·고조선") return /선사|고조선|여러나라/.test(era.replace(/\s/g,""));
  if (period === "근대") return /근대|개항|일제|구한말/.test(era);
  return era.includes(period);
};

/** Compare the stem, correct choice and opening explanation, excluding distractor keyword lists. */
export function historyRelevance(event: HistoryEvent, question: Question): number {
  if (!eraMatch(event.period,question.era)) return 0;
  const direct = normalize(`${question.content} ${question.passage ?? ""} ${question.choices[question.correctAnswer - 1] ?? ""}`);
  // Recent image questions begin the explanation with the correct answer.
  // Only the first paragraph describes the target, later ones compare distractors.
  const explanation = (question.explanation ?? "").trimStart();
  const answer = "①②③④⑤"[question.correctAnswer - 1];
  const opening = explanation.startsWith(answer) ? explanation.slice(1) : explanation;
  const introduction = normalize(opening.split(/\r?\n\s*\r?\n|(?:^|\n)\s*[1-5][.)번]|[①②③④⑤]/)[0].slice(0, 220));
  const specificTerms = event.id === "imjin" ? ["임진왜란","탄금대","부산진","동래성","북관대첩","행주대첩"] : event.id === "hansan" ? ["한산도","학익진","견내량"] : event.keywords;
  return specificTerms.map(normalize).reduce((score, term) => score + (direct.includes(term) ? 4 : 0) + (introduction.includes(term) ? 2 : 0), 0);
}
