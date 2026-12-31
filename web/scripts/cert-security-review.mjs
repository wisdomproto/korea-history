import { reviewSecuritySystemNetwork, securitySystemNetworkFigures, securitySystemNetworkReviewedImages, securitySystemNetworkInvalid } from './cert-security-system-network-review.mjs';
import { reviewSecurityApplication, securityApplicationFigures, securityApplicationReviewedImages, securityApplicationInvalid } from './cert-security-application-review.mjs';
import { reviewSecurityGeneralManagement, securityGeneralManagementFigures, securityGeneralManagementReviewedImages, securityGeneralManagementInvalid } from './cert-security-general-management-review.mjs';

export const securityFigures = new Set();
export const securityReviewedImages = new Set();
export const securityInvalidQuestions = new Set();

export function reviewSecurity(papers) {
  const reviews = [reviewSecuritySystemNetwork, reviewSecurityApplication, reviewSecurityGeneralManagement].map(review => review(papers));
  for (const set of [securitySystemNetworkFigures, securityApplicationFigures, securityGeneralManagementFigures]) {
    for (const key of set) securityFigures.add(key);
  }
  for (const set of [securitySystemNetworkReviewedImages, securityApplicationReviewedImages, securityGeneralManagementReviewedImages]) {
    for (const key of set) securityReviewedImages.add(key);
  }
  for (const set of [securitySystemNetworkInvalid, securityApplicationInvalid, securityGeneralManagementInvalid]) {
    for (const key of set) securityInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => `${paper.exam_id}:${question.number}`);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
