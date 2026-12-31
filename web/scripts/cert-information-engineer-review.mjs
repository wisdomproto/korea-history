import { reviewInformationEngineerDesign, informationEngineerDesignFigures, informationEngineerDesignInvalid } from './cert-information-engineer-design-review.mjs';
import { reviewInformationEngineerDatabase, informationEngineerDatabaseFigures, informationEngineerDatabaseInvalid } from './cert-information-engineer-database-review.mjs';
import { reviewInformationEngineerProgramming, informationEngineerProgrammingFigures, informationEngineerProgrammingInvalid } from './cert-information-engineer-programming-review.mjs';

export const informationEngineerFigures = new Set();
export const informationEngineerInvalidQuestions = new Set();
export function reviewInformationEngineer(papers) {
  const reviews = [reviewInformationEngineerDatabase, reviewInformationEngineerDesign, reviewInformationEngineerProgramming].map(review => review(papers));
  for (const figures of [informationEngineerDatabaseFigures, informationEngineerDesignFigures, informationEngineerProgrammingFigures]) {
    for (const key of figures) informationEngineerFigures.add(key);
  }
  for (const invalid of [informationEngineerDatabaseInvalid, informationEngineerDesignInvalid, informationEngineerProgrammingInvalid]) {
    for (const key of invalid) informationEngineerInvalidQuestions.add(key);
  }
  const rows = Object.fromEntries(papers.map(paper => [paper.exam_id, reviews.flatMap(review => review.rows[paper.exam_id] ?? [])]));
  const unresolved = papers.flatMap(paper => {
    const linked = new Set(rows[paper.exam_id].map(row => row[0]));
    return paper.questions.filter(question => !linked.has(question.number)).map(question => paper.exam_id + ':' + question.number);
  });
  return { rows, unresolved, audits: reviews.flatMap(review => review.audits) };
}
