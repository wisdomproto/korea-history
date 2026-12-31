import { reviewHazmatCraftFire, hazmatCraftFireFigures, hazmatCraftFireInvalid } from './cert-hazmat-craft-fire-review.mjs';
import { reviewHazmatCraftHandlingFirst, hazmatCraftHandlingFirstFigures, hazmatCraftHandlingFirstInvalid } from './cert-hazmat-craft-handling-first-review.mjs';
import { reviewHazmatCraftHandlingSecond, hazmatCraftHandlingSecondFigures, hazmatCraftHandlingSecondInvalid } from './cert-hazmat-craft-handling-second-review.mjs';

export const hazmatCraftFigures = new Set();
export const hazmatCraftInvalidQuestions = new Set();
export function reviewHazmatCraft(papers) {
  const reviews = [reviewHazmatCraftHandlingFirst, reviewHazmatCraftFire, reviewHazmatCraftHandlingSecond].map(review => review(papers));
  for (const figures of [hazmatCraftHandlingFirstFigures, hazmatCraftFireFigures, hazmatCraftHandlingSecondFigures]) {
    for (const key of figures) hazmatCraftFigures.add(key);
  }
  for (const invalid of [hazmatCraftHandlingFirstInvalid, hazmatCraftFireInvalid, hazmatCraftHandlingSecondInvalid]) {
    for (const key of invalid) hazmatCraftInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
