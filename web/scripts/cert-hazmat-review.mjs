import { reviewHazmatChemistry, hazmatChemistryFigures, hazmatChemistryInvalid } from './cert-hazmat-chemistry-review.mjs';
import { reviewHazmatFire, hazmatFireFigures, hazmatFireInvalid } from './cert-hazmat-fire-review.mjs';
import { reviewHazmatHandling, hazmatHandlingFigures, hazmatHandlingInvalid } from './cert-hazmat-handling-review.mjs';

export const hazmatFigures = new Set();
export const hazmatInvalidQuestions = new Set();
export function reviewHazmat(papers) {
  const reviews = [reviewHazmatChemistry, reviewHazmatFire, reviewHazmatHandling].map(review => review(papers));
  for (const figures of [hazmatChemistryFigures, hazmatFireFigures, hazmatHandlingFigures]) {
    for (const key of figures) hazmatFigures.add(key);
  }
  for (const invalid of [hazmatChemistryInvalid, hazmatFireInvalid, hazmatHandlingInvalid]) {
    for (const key of invalid) hazmatInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
