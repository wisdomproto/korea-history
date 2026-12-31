import { reviewConstructionIndustrialApplied, constructionIndustrialAppliedFigures, constructionIndustrialAppliedInvalid } from './cert-electrical-construction-industrial-applied-review.mjs';
import { reviewConstructionIndustrialPowerMachines, constructionIndustrialPowerMachinesFigures, constructionIndustrialPowerMachinesInvalid } from './cert-electrical-construction-industrial-power-machines-review.mjs';
import { reviewConstructionIndustrialCircuits, constructionIndustrialCircuitsFigures, constructionIndustrialCircuitsInvalid } from './cert-electrical-construction-industrial-circuits-review.mjs';
import { reviewConstructionIndustrialStandards, constructionIndustrialStandardsFigures, constructionIndustrialStandardsInvalid } from './cert-electrical-construction-industrial-standards-review.mjs';

export const constructionIndustrialFigures = new Set();
export const constructionIndustrialInvalidQuestions = new Set();
export function reviewElectricalConstructionIndustrial(papers) {
  const reviews = [reviewConstructionIndustrialApplied, reviewConstructionIndustrialPowerMachines, reviewConstructionIndustrialCircuits, reviewConstructionIndustrialStandards].map(review => review(papers));
  for (const figures of [constructionIndustrialAppliedFigures, constructionIndustrialPowerMachinesFigures, constructionIndustrialCircuitsFigures, constructionIndustrialStandardsFigures]) {
    for (const key of figures) constructionIndustrialFigures.add(key);
  }
  for (const invalid of [constructionIndustrialAppliedInvalid, constructionIndustrialPowerMachinesInvalid, constructionIndustrialCircuitsInvalid, constructionIndustrialStandardsInvalid]) {
    for (const key of invalid) constructionIndustrialInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
