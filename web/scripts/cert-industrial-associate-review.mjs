import { reviewIndustrialAssociateMechanical, industrialAssociateMechanicalFigures, industrialAssociateMechanicalInvalid } from './cert-industrial-associate-mechanical-review.mjs';
import { reviewIndustrialAssociateManagement, industrialAssociateManagementFigures, industrialAssociateManagementInvalid } from './cert-industrial-associate-management-review.mjs';
import { reviewIndustrialAssociateConstruction, industrialAssociateConstructionFigures, industrialAssociateConstructionInvalid } from './cert-industrial-associate-construction-review.mjs';

export const industrialAssociateFigures = new Set();
export const industrialAssociateInvalidQuestions = new Set();
export function reviewIndustrialAssociate(papers) {
  const reviews = [reviewIndustrialAssociateManagement, reviewIndustrialAssociateMechanical, reviewIndustrialAssociateConstruction].map(review => review(papers));
  for (const figures of [industrialAssociateManagementFigures, industrialAssociateMechanicalFigures, industrialAssociateConstructionFigures]) {
    for (const key of figures) industrialAssociateFigures.add(key);
  }
  for (const invalid of [industrialAssociateManagementInvalid, industrialAssociateMechanicalInvalid, industrialAssociateConstructionInvalid]) {
    for (const key of invalid) industrialAssociateInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
