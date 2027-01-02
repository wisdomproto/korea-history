export type ScorableQuestion = { id: number; type: string; answers: number[] };

export const MOCK_BLUEPRINT = [
  { type: 'text', answers: 1, count: 17, points: 2 },
  { type: 'text', answers: 2, count: 4, points: 3 },
  { type: 'photo', answers: 2, count: 7, points: 3 },
  { type: 'illustration', answers: 2, count: 6, points: 3 },
  { type: 'sign', answers: 1, count: 5, points: 2 },
  { type: 'video', answers: 1, count: 1, points: 5 },
] as const;

export function isCorrect(question: ScorableQuestion, selected: number[]) {
  return question.answers.length === selected.length && question.answers.every(answer => selected.includes(answer));
}

export function pointValue(question: ScorableQuestion) {
  const rule = MOCK_BLUEPRINT.find(rule => rule.type === question.type && rule.answers === question.answers.length);
  return rule?.points ?? 0;
}

export function makeMock<T extends ScorableQuestion>(bank: T[]): T[] {
  return MOCK_BLUEPRINT.flatMap(rule => {
    const candidates = bank.filter(question => question.type === rule.type && question.answers.length === rule.answers);
    if (candidates.length < rule.count) throw new Error(`Insufficient ${rule.type} questions`);
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    return candidates.slice(0, rule.count);
  });
}

export function calculateScore(questions: ScorableQuestion[], responses: Record<number, number[]>) {
  return questions.reduce((total, question) => total + (isCorrect(question, responses[question.id] ?? []) ? pointValue(question) : 0), 0);
}

export function passThreshold(license: string) { return license === '2' ? 60 : 70; }
