export const MARKED_QUESTIONS_KEY = "gcnote-marked-han-questions-v1";

export function getMarkedQuestionIds(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const ids = JSON.parse(localStorage.getItem(MARKED_QUESTIONS_KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : [];
  } catch { return []; }
}

export function toggleMarkedQuestion(id: number): boolean {
  const ids = new Set(getMarkedQuestionIds());
  const marked = !ids.has(id);
  if (marked) ids.add(id);
  else ids.delete(id);
  localStorage.setItem(MARKED_QUESTIONS_KEY, JSON.stringify([...ids]));
  return marked;
}
