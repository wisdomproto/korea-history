import { reviewInformationAssociateSystem, informationAssociateSystemFigures, informationAssociateSystemInvalid } from './cert-information-associate-system-review.mjs';
import { reviewInformationAssociateDatabase, informationAssociateDatabaseFigures, informationAssociateDatabaseInvalid } from './cert-information-associate-database-review.mjs';
import { reviewInformationAssociateNetwork, informationAssociateNetworkFigures, informationAssociateNetworkInvalid } from './cert-information-associate-network-review.mjs';

export const informationAssociateFigures = new Set();
export const informationAssociateInvalidQuestions = new Set();
export function reviewInformationAssociate(papers) {
  const reviews = [reviewInformationAssociateDatabase, reviewInformationAssociateSystem, reviewInformationAssociateNetwork].map(review => review(papers));
  for (const figures of [informationAssociateDatabaseFigures, informationAssociateSystemFigures, informationAssociateNetworkFigures]) {
    for (const key of figures) informationAssociateFigures.add(key);
  }
  for (const invalid of [informationAssociateDatabaseInvalid, informationAssociateSystemInvalid, informationAssociateNetworkInvalid]) {
    for (const key of invalid) informationAssociateInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
