import { reviewFireIndustrialMechanicalCommon, fireIndustrialMechanicalCommonFigures, fireIndustrialMechanicalCommonInvalid } from './cert-fire-industrial-mechanical-common-review.mjs';
import { reviewFireIndustrialMechanicalFluid, fireIndustrialMechanicalFluidFigures, fireIndustrialMechanicalFluidInvalid } from './cert-fire-industrial-mechanical-fluid-review.mjs';
import { reviewFireIndustrialMechanicalFacilities, fireIndustrialMechanicalFacilitiesFigures, fireIndustrialMechanicalFacilitiesInvalid } from './cert-fire-industrial-mechanical-facilities-review.mjs';

export const fireIndustrialMechanicalFigures = new Set();
export const fireIndustrialMechanicalInvalidQuestions = new Set();
export function reviewFireIndustrialMechanical(papers) {
  const reviews = [reviewFireIndustrialMechanicalCommon, reviewFireIndustrialMechanicalFluid, reviewFireIndustrialMechanicalFacilities].map(review => review(papers));
  for (const figures of [fireIndustrialMechanicalCommonFigures, fireIndustrialMechanicalFluidFigures, fireIndustrialMechanicalFacilitiesFigures]) {
    for (const key of figures) fireIndustrialMechanicalFigures.add(key);
  }
  for (const invalid of [fireIndustrialMechanicalCommonInvalid, fireIndustrialMechanicalFluidInvalid, fireIndustrialMechanicalFacilitiesInvalid]) {
    for (const key of invalid) fireIndustrialMechanicalInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
