import { reviewSecurityAssociateSystemNetwork, securityAssociateSystemNetworkInvalid, securityAssociateSystemNetworkReviewedImages } from './cert-security-associate-system-network-review.mjs';
import { reviewSecurityAssociateApplicationGeneral, securityAssociateApplicationGeneralInvalid, securityAssociateApplicationGeneralReviewedImages } from './cert-security-associate-application-general-review.mjs';

export const securityAssociateInvalidQuestions = new Set();
export const securityAssociateReviewedImages = new Set();

export function reviewSecurityAssociate(papers) {
  const reviews = [reviewSecurityAssociateSystemNetwork(papers), reviewSecurityAssociateApplicationGeneral(papers)];
  for (const set of [securityAssociateSystemNetworkInvalid, securityAssociateApplicationGeneralInvalid]) {
    for (const key of set) securityAssociateInvalidQuestions.add(key);
  }
  for (const set of [securityAssociateSystemNetworkReviewedImages, securityAssociateApplicationGeneralReviewedImages]) {
    for (const key of set) securityAssociateReviewedImages.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => `${paper.exam_id}:${question.number}`);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
