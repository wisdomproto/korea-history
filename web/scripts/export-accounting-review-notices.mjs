import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { adjudicatedAccounting } from './cert-accounting-individual-review.mjs';

const stems = ['전산회계-1급', '전산회계-2급', '전산세무-1급', '전산세무-2급'];
const images = values => (values ?? []).map(value => value.local_path ?? value.url);
const fingerprint = question => createHash('sha256').update(JSON.stringify([
  question.text, images(question.images), question.choices.map(choice => [choice.number, choice.text, images(choice.images)]), question.correct_answer,
])).digest('hex');
const notices = {};
for (const stem of stems) {
  const papers = JSON.parse(fs.readFileSync(new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url), 'utf8'));
  for (const paper of papers) for (const question of paper.questions) {
    const id = `${paper.exam_id}:${question.number}`;
    const correction = adjudicatedAccounting(id, question);
    if (!correction) continue;
    if (correction.reasons?.length !== 4 || correction.reasons.some(reason => !reason.trim()) || !correction.basis) throw Error(id);
    notices[question.question_id] = {
      fingerprint: fingerprint(question),
      archivedAnswer: question.correct_answer,
      adjudicatedAnswers: correction.answers,
      sourceReportedAnswers: correction.sourceReportedAnswers ?? [],
      ...(correction.conditionalAnswer ? { conditionalAnswer: correction.conditionalAnswer } : {}),
      message: correction.basis, sources: correction.sources ?? [], choiceReasons: correction.reasons,
    };
  }
}
fs.writeFileSync(new URL('../lib/accounting-review-notices.json', import.meta.url), JSON.stringify(notices, null, 2) + '\n');
console.log(JSON.stringify({ questions: Object.keys(notices).length }));
