import { reviewConstructionIndustrialErgonomics, constructionIndustrialErgonomicsFigures, constructionIndustrialErgonomicsInvalid } from './cert-construction-industrial-ergonomics-review.mjs';
import { reviewConstructionIndustrialManagement, constructionIndustrialManagementFigures, constructionIndustrialManagementInvalid } from './cert-construction-industrial-management-review.mjs';
import { reviewConstructionIndustrialMaterials, constructionIndustrialMaterialsFigures, constructionIndustrialMaterialsInvalid } from './cert-construction-industrial-materials-review.mjs';

export const constructionSafetyIndustrialFigures = new Set();
export const constructionSafetyIndustrialInvalidQuestions = new Set();
export function reviewConstructionSafetyIndustrial(papers) {
  const reviews = [reviewConstructionIndustrialManagement, reviewConstructionIndustrialErgonomics, reviewConstructionIndustrialMaterials].map(review => review(papers));
  for (const figures of [constructionIndustrialManagementFigures, constructionIndustrialErgonomicsFigures, constructionIndustrialMaterialsFigures]) {
    for (const key of figures) constructionSafetyIndustrialFigures.add(key);
  }
  for (const invalid of [constructionIndustrialManagementInvalid, constructionIndustrialErgonomicsInvalid, constructionIndustrialMaterialsInvalid]) {
    for (const key of invalid) constructionSafetyIndustrialInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
