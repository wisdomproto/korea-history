import { reviewEngineerMagnetism, engineerMagnetismFigures } from './cert-electrical-engineer-magnetism-review.mjs';
import { reviewEngineerPower, engineerPowerFigures } from './cert-electrical-engineer-power-review.mjs';
import { reviewEngineerMachines, engineerMachinesFigures } from './cert-electrical-engineer-machines-review.mjs';
import { reviewEngineerCircuits, engineerCircuitsFigures } from './cert-electrical-engineer-circuits-review.mjs';
import { reviewEngineerStandards, engineerStandardsFigures } from './cert-electrical-engineer-standards-review.mjs';

export const engineerFigures = new Set();
export function reviewElectricalEngineer(papers) {
  const reviews = [reviewEngineerMagnetism, reviewEngineerPower, reviewEngineerMachines, reviewEngineerCircuits, reviewEngineerStandards].map(review => review(papers));
  for (const figures of [engineerMagnetismFigures, engineerPowerFigures, engineerMachinesFigures, engineerCircuitsFigures, engineerStandardsFigures]) {
    for (const key of figures) engineerFigures.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => `${paper.exam_id}:${question.number}`);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
