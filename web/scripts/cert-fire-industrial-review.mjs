import { reviewFireIndustrialCommon, fireIndustrialCommonFigures, fireIndustrialCommonInvalid } from './cert-fire-industrial-common-review.mjs';
import { reviewFireIndustrialElectric, fireIndustrialElectricFigures, fireIndustrialElectricInvalid } from './cert-fire-industrial-electric-review.mjs';
import { reviewFireIndustrialFacilities, fireIndustrialFacilitiesFigures, fireIndustrialFacilitiesInvalid } from './cert-fire-industrial-facilities-review.mjs';

export const fireIndustrialFigures = new Set();
export const fireIndustrialInvalidQuestions = new Set();
export function reviewFireIndustrial(papers) {
  const reviews = [reviewFireIndustrialCommon, reviewFireIndustrialElectric, reviewFireIndustrialFacilities].map(review => review(papers));
  for (const figures of [fireIndustrialCommonFigures, fireIndustrialElectricFigures, fireIndustrialFacilitiesFigures]) {
    for (const key of figures) fireIndustrialFigures.add(key);
  }
  for (const invalid of [fireIndustrialCommonInvalid, fireIndustrialElectricInvalid, fireIndustrialFacilitiesInvalid]) {
    for (const key of invalid) fireIndustrialInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
