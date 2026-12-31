import { reviewFireMechanicalCommon, fireMechanicalCommonFigures, fireMechanicalCommonInvalid } from './cert-fire-mechanical-common-review.mjs';
import { reviewFireFluid, fireFluidFigures, fireFluidInvalid } from './cert-fire-mechanical-fluid-review.mjs';
import { reviewFireMechanicalFacilities, fireMechanicalFacilitiesFigures, fireMechanicalFacilitiesInvalid } from './cert-fire-mechanical-facilities-review.mjs';

export const fireMechanicalFigures = new Set();
export const fireMechanicalInvalidQuestions = new Set();
export function reviewFireMechanical(papers) {
  const reviews = [reviewFireMechanicalCommon, reviewFireFluid, reviewFireMechanicalFacilities].map(review => review(papers));
  for (const figures of [fireMechanicalCommonFigures, fireFluidFigures, fireMechanicalFacilitiesFigures]) {
    for (const key of figures) fireMechanicalFigures.add(key);
  }
  for (const invalid of [fireMechanicalCommonInvalid, fireFluidInvalid, fireMechanicalFacilitiesInvalid]) {
    for (const key of invalid) fireMechanicalInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
