import * as applied from './cert-electrical-construction-applied-review.mjs';
import * as powerMachines from './cert-electrical-construction-power-machines-review.mjs';
import * as circuits from './cert-electrical-construction-circuits-review.mjs';
import { reviewConstructionStandards, constructionStandardsFigures } from './cert-electrical-construction-standards-review.mjs';

export const constructionFigures = new Set();
export const constructionInvalidQuestions = new Set();
export function reviewElectricalConstruction(papers) {
  const reviews = [applied.reviewConstructionApplied, powerMachines.reviewConstructionPowerMachines, circuits.reviewConstructionCircuits, reviewConstructionStandards].map(review => review(papers));
  for (const figures of [applied.constructionAppliedFigures, powerMachines.constructionPowerMachinesFigures, circuits.constructionCircuitsFigures, constructionStandardsFigures]) {
    for (const key of figures) constructionFigures.add(key);
  }
  for (const invalid of [applied.constructionAppliedInvalid, powerMachines.constructionPowerMachinesInvalid, circuits.constructionCircuitInvalid]) {
    if (invalid) for (const key of invalid) constructionInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
