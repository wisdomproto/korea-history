import raw from "./history-auto-review.json";

export type HistoryAutoConcept = {
  answer: string;
  body: string;
  event?: string;
  newFact: boolean;
  refs: [id: number, mask: number, correctAnswer?: number][];
};

const reviews = raw as Record<string, HistoryAutoConcept[]>;
export const historyAutoConcepts = (id: string) => reviews[id] ?? [];
export const historyAutoIds = (id: string) => [...new Set(historyAutoConcepts(id).flatMap(row => row.refs.map(([qid]) => qid)))];

const escape = (value: string) => value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]!));

export function historyAutoHtml(id: string) {
  const rows = [...new Map(historyAutoConcepts(id).filter(row=>row.newFact).map(row=>[JSON.stringify([row.answer,row.body]),row])).values()];
  if (!rows.length) return "";
  return `<h2>기출에서 보강한 개념</h2><table><thead><tr><th>핵심 개념</th><th>출제 판단 기준</th></tr></thead><tbody>${rows.map(row => `<tr><td><strong class="keyword">${escape(row.answer)}</strong></td><td>${escape(row.body)}</td></tr>`).join("")}</tbody></table>`;
}
