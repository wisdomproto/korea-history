import { reviewBeautyGeneral } from './cert-beauty-general-review.mjs';
import { reviewBeautySkin } from './cert-beauty-skin-review.mjs';
import { reviewBeautyNail } from './cert-beauty-nail-review.mjs';
import { reviewBeautyGeneralLaw } from './cert-beauty-general-law-review.mjs';

const reviews = {
  미용사일반: reviewBeautyGeneral,
  미용사피부: reviewBeautySkin,
  미용사네일: reviewBeautyNail,
};

export function reviewBeautyCertification(stem, papers) {
  const review = reviews[stem];
  if (!review) throw new Error(`Unknown beauty certification: ${stem}`);
  const result = review(papers);
  if (stem === '미용사일반') {
    const lawRows = reviewBeautyGeneralLaw(papers);
    for (const paper of papers) {
      result.rows[paper.exam_id] = [...(result.rows[paper.exam_id] ?? []).filter(row => row[0] <= 50), ...(lawRows[paper.exam_id] ?? [])];
    }
    result.unresolved = papers.flatMap(paper => {
      const linked = new Set(result.rows[paper.exam_id].map(row => row[0]));
      return paper.questions.filter(q => !linked.has(q.number)).map(q => `${paper.exam_id}:${q.number}`);
    });
  }
  return result;
}
