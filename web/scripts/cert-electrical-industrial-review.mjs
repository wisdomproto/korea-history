import { reviewIndustrialMagnetism, industrialMagnetismFigures } from './cert-electrical-industrial-magnetism-review.mjs';
import { reviewIndustrialPower, industrialPowerFigures } from './cert-electrical-industrial-power-review.mjs';
import { reviewIndustrialMachines, industrialMachinesFigures } from './cert-electrical-industrial-machines-review.mjs';
import { reviewIndustrialCircuits, industrialCircuitsFigures } from './cert-electrical-industrial-circuits-review.mjs';
import { reviewIndustrialStandards, industrialStandardsFigures } from './cert-electrical-industrial-standards-review.mjs';

export const industrialFigures = new Set();
export function reviewElectricalIndustrial(papers) {
  const reviews = [reviewIndustrialMagnetism, reviewIndustrialPower, reviewIndustrialMachines, reviewIndustrialCircuits, reviewIndustrialStandards].map(review => review(papers));
  for (const figures of [industrialMagnetismFigures, industrialPowerFigures, industrialMachinesFigures, industrialCircuitsFigures, industrialStandardsFigures]) {
    for (const key of figures) industrialFigures.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => `${paper.exam_id}:${question.number}`);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
