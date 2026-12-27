import type { PoolNote } from "./pool-notes";

// Preserve meaningful spaces in authored spelling alternatives.
const normalize = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

// Only use comparable numerical distractors from the same unit. Text terms
// require an authored alternative to avoid ambiguous or trivial options.
export function poolAlternative(note: PoolNote, unitNotes: PoolNote[]): string {
  const [body, answer, other] = note;
  if (other.trim() && normalize(other) !== normalize(answer)) return other;
  if (note[7] === "comparison") return "";
  const number = (value: string) => /^(\d+(?:\.\d+)?)\s*(일|개월|년|명|인|세|시간|분|만원|원|%)\s*(이상|이하|초과|미만)?$/.exec(value.trim());
  const target = number(answer);
  if (!target) return "";
  const candidates = unitNotes.map(n => n[1]).filter(value => {
    const candidate = number(value);
    return candidate && candidate[2] === target[2] && candidate[3] === target[3]
      && Number(candidate[1]) !== Number(target[1]) && !body.includes(value);
  });
  return candidates.sort((a,b) => Math.abs(Number(number(a)![1])-Number(target[1]))-Math.abs(Number(number(b)![1])-Number(target[1])))[0] ?? "";
}
