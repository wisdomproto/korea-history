import { reviewInformationCraftHardware, informationCraftHardwareFigures, informationCraftHardwareInvalid } from './cert-information-craft-hardware-review.mjs';
import { reviewInformationCraftPackage, informationCraftPackageFigures, informationCraftPackageInvalid, informationCraftPackageReviewedImages } from './cert-information-craft-package-review.mjs';
import { reviewInformationCraftNetwork, informationCraftNetworkFigures, informationCraftNetworkInvalid } from './cert-information-craft-network-review.mjs';

export const informationCraftFigures = new Set();
export const informationCraftReviewedImages = new Set();
export const informationCraftInvalidQuestions = new Set();
export function reviewInformationCraft(papers) {
  const reviews = [reviewInformationCraftPackage, reviewInformationCraftHardware, reviewInformationCraftNetwork].map(review => review(papers));
  for (const figures of [informationCraftPackageFigures, informationCraftHardwareFigures, informationCraftNetworkFigures]) {
    for (const key of figures) informationCraftFigures.add(key);
  }
  for (const images of [informationCraftPackageReviewedImages, informationCraftHardwareFigures, informationCraftNetworkFigures]) {
    for (const key of images) informationCraftReviewedImages.add(key);
  }
  for (const invalid of [informationCraftPackageInvalid, informationCraftHardwareInvalid, informationCraftNetworkInvalid]) {
    for (const key of invalid) informationCraftInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
