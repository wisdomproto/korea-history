import { reviewFireTheory, fireTheoryFigures, fireTheoryInvalid } from './cert-fire-electrical-theory-review.mjs';
import { reviewFireElectric, fireElectricFigures, fireElectricInvalid } from './cert-fire-electrical-electric-review.mjs';
import { reviewFireLaw, fireLawFigures, fireLawInvalid } from './cert-fire-electrical-law-review.mjs';
import { reviewFireFacilities, fireFacilitiesFigures, fireFacilitiesInvalid } from './cert-fire-electrical-facilities-review.mjs';

export const fireElectricalFigures = new Set();
export const fireElectricalInvalidQuestions = new Set();
export function reviewFireElectrical(papers) {
  const reviews = [reviewFireTheory, reviewFireElectric, reviewFireLaw, reviewFireFacilities].map(review => review(papers));
  for (const figures of [fireTheoryFigures, fireElectricFigures, fireLawFigures, fireFacilitiesFigures]) {
    for (const key of figures) fireElectricalFigures.add(key);
  }
  for (const invalid of [fireTheoryInvalid, fireElectricInvalid, fireLawInvalid, fireFacilitiesInvalid]) {
    for (const key of invalid) fireElectricalInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
