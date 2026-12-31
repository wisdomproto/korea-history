import { reviewEstateEconomics, estateEconomicsFigures } from './cert-estate-economics-review.mjs';
import { reviewEstateEconomicsFigures, estateEconomicsExtraFigures } from './cert-estate-economics-figures.mjs';
import { reviewEstateCivil, estateCivilFigures } from './cert-estate-civil-review.mjs';
import { reviewEstateBroker, estateBrokerFigures } from './cert-estate-broker-review.mjs';
import { reviewEstatePublic, estatePublicFigures } from './cert-estate-public-review.mjs';

export const estateFigures = new Set([...estateEconomicsFigures, ...estateEconomicsExtraFigures, ...estateCivilFigures, ...estateBrokerFigures, ...estatePublicFigures]);

export function reviewEstate(stem, papers) {
  // Official PDFs include all five choices in the source image and the OCR text.
  const studyPapers = papers.map(paper => ({...paper, questions:paper.questions.map(q=>q.originalText && q.images?.some(image=>image.url.startsWith('/estate-exams/')) ? {...q,text:q.originalText} : q)}));
  const subjects = stem.endsWith('1차') ? [reviewEstateEconomics, reviewEstateCivil] : [reviewEstateBroker, reviewEstatePublic];
  const reviews = subjects.map(review => review(studyPapers));
  const figureRows = stem.endsWith('1차') ? reviewEstateEconomicsFigures(studyPapers) : {};
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, [...(figureRows[paper.exam_id] ?? []),...reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]]));
  for (const paper of papers) {
    const scanned = new Set(paper.questions.filter(q => q.images?.some(image => image.url.startsWith('/estate-exams/'))).map(q => q.number));
    rows[paper.exam_id] = rows[paper.exam_id].map(row => scanned.has(row[0]) ? [row[0], [1], ...row.slice(2)] : row);
  }
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(q => !linked.has(q.number)).map(q => `${paper.exam_id}:${q.number}`);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits ?? []) };
}
