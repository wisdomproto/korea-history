import { reviewSafetyManagement, safetyManagementFigures } from './cert-industrial-safety-management-review.mjs';
import { reviewSafetyMechanical, safetyMechanicalFigures } from './cert-industrial-safety-mechanical-review.mjs';
import { reviewSafetyChemical, safetyChemicalFigures } from './cert-industrial-safety-chemical-review.mjs';
import { reviewSafetyManagementFigures, safetyManagementExtraFigures } from './cert-industrial-safety-management-figures.mjs';

export const safetyFigures = new Set([...safetyManagementFigures, ...safetyMechanicalFigures, ...safetyChemicalFigures, ...safetyManagementExtraFigures]);

export function reviewIndustrialSafety(papers) {
  const reviews = [reviewSafetyManagement, reviewSafetyMechanical, reviewSafetyChemical].map(review => review(papers));
  const visualRows = reviewSafetyManagementFigures(papers);
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, [...(visualRows[paper.exam_id] ?? []), ...reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => `${paper.exam_id}:${question.number}`);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits ?? []) };
}
