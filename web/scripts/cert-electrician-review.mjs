import fs from 'node:fs';
import { reviewElectricianTheory, electricianTheoryFigures } from './cert-electrician-theory-review.mjs';
import { reviewElectricianMachines, electricianMachinesFigures } from './cert-electrician-machines-review.mjs';
import { reviewElectricianInstallation, electricianInstallationFigures } from './cert-electrician-installation-review.mjs';

const historicalSections = JSON.parse(fs.readFileSync(new URL('../lib/electrician-section-map.json', import.meta.url), 'utf8'));
export const electricianFigures = new Set([...electricianTheoryFigures, ...electricianMachinesFigures, ...electricianInstallationFigures]);

export function electricianSectionFor(paper, question) {
  const number = historicalSections[paper.exam_id]?.[question.number - 1] ?? Math.ceil(question.number / 20);
  return `s${number}`;
}

export function reviewElectrician(papers) {
  const reviews = [reviewElectricianTheory, reviewElectricianMachines, reviewElectricianInstallation].map(review => review(papers, electricianSectionFor));
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => `${paper.exam_id}:${question.number}`);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
