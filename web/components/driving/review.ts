export const MASTERY_STREAK = 2;

export type ReviewSource = 'mock' | 'practice' | 'review' | 'legacy';
export type ReviewEntry = {
  misses: number;
  correctStreak: number;
  sources: ReviewSource[];
  lastWrongAt?: string;
  lastWrongChoices?: number[];
  lastReviewedAt?: string;
  reviewCount: number;
};
export type ReviewHistory = Record<number, ReviewEntry>;

export function restoreReview(answers: Record<number, boolean>, history?: ReviewHistory): ReviewHistory {
  const result = { ...history };
  for (const [id, correct] of Object.entries(answers)) {
    if (!correct && !result[Number(id)]) {
      result[Number(id)] = { misses: 1, correctStreak: 0, sources: ['legacy'], reviewCount: 0 };
    }
  }
  return result;
}

export function isMastered(entry: ReviewEntry) {
  return entry.correctStreak >= MASTERY_STREAK;
}

export function recordReviewResults(
  history: ReviewHistory,
  results: { id: number; correct: boolean; choices: number[] }[],
  source: Exclude<ReviewSource, 'legacy'>,
  at: string,
): ReviewHistory {
  const next = { ...history };
  for (const result of results) {
    const previous = next[result.id];
    if (!previous && result.correct) continue;
    const entry: ReviewEntry = previous ?? { misses: 0, correctStreak: 0, sources: [], reviewCount: 0 };
    next[result.id] = {
      ...entry,
      misses: entry.misses + Number(!result.correct),
      correctStreak: result.correct ? Math.min(MASTERY_STREAK, entry.correctStreak + 1) : 0,
      sources: result.correct ? entry.sources : [...new Set([...entry.sources, source])],
      ...(result.correct ? {} : { lastWrongAt: at, lastWrongChoices: [...result.choices] }),
      ...(source === 'review' ? { lastReviewedAt: at, reviewCount: entry.reviewCount + 1 } : {}),
    };
  }
  return next;
}
