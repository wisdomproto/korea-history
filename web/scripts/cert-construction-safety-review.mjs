import { reviewConstructionSafetyErgonomics, constructionSafetyErgonomicsFigures, constructionSafetyErgonomicsInvalid } from './cert-construction-safety-ergonomics-review.mjs';
import { reviewConstructionSafetyManagement, constructionSafetyManagementFigures, constructionSafetyManagementInvalid } from './cert-construction-safety-management-review.mjs';
import { reviewConstructionSafetyMaterials, constructionSafetyMaterialsFigures, constructionSafetyMaterialsInvalid } from './cert-construction-safety-materials-review.mjs';

export const constructionSafetyFigures = new Set();
export const constructionSafetyInvalidQuestions = new Set();
export function reviewConstructionSafety(papers) {
  const reviews = [reviewConstructionSafetyManagement, reviewConstructionSafetyErgonomics, reviewConstructionSafetyMaterials].map(review => review(papers));
  for (const figures of [constructionSafetyManagementFigures, constructionSafetyErgonomicsFigures, constructionSafetyMaterialsFigures]) {
    for (const key of figures) constructionSafetyFigures.add(key);
  }
  for (const invalid of [constructionSafetyManagementInvalid, constructionSafetyErgonomicsInvalid, constructionSafetyMaterialsInvalid]) {
    for (const key of invalid) constructionSafetyInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
