import fs from 'node:fs';
import {civilAdminScienceDirect, civilAdminScienceReasons} from './civil-admin-science-review.mjs';

const root = '.exam-sources/pools/';
const stems = fs.readdirSync(root).filter(name => /행정학개론\.json$/.test(name));
const totals = [];
const explanations = {};
const pending = [];
const errors = [];
for (const stem of stems) {
  const papers = JSON.parse(fs.readFileSync(root + stem, 'utf8'));
  const counts = {stem, questions: 0, choices: 0, reviewed: 0, reviewedChoices: 0, pendingImages: 0};
  for (const paper of papers) for (const q of paper.questions) {
    const ref = `${paper.exam_id}:${q.number}`;
    counts.questions++;
    counts.choices += q.choices.length;
    const review = civilAdminScienceReasons[ref];
    if (!review) {
      const images = [...(q.images ?? []), ...q.choices.flatMap(c => c.images ?? [])];
      if (images.length) counts.pendingImages++;
      pending.push({ref, stem, images: images.map(img => img.url)});
      continue;
    }
    if (review.correct !== q.correct_answer || review.reasons.length !== q.choices.length) errors.push(`${ref}: answer or option count differs`);
    const rows = (civilAdminScienceDirect[paper.exam_id] ?? []).filter(row => row[0] === q.number);
    if (!rows.some(row => row[6] === 'summary')) errors.push(`${ref}: missing summary`);
    for (const [, , , body, answer, other, mode] of rows) {
      if (mode !== 'summary' && (!answer || !other || body.split(answer).length !== 2 || answer === other)) errors.push(`${ref}: invalid blank ${answer}`);
    }
    if (explanations[q.question_id]) errors.push(`${ref}: duplicate source id`);
    explanations[q.question_id] = {answer: review.correct, reasons: review.reasons};
    counts.reviewed++;
    counts.reviewedChoices += review.reasons.length;
  }
  totals.push(counts);
}
fs.writeFileSync('.exam-sources/admin-science-coverage.json', JSON.stringify({totals, pending, errors}, null, 2));
console.log(JSON.stringify({totals, pending: pending.length, errors}, null, 2));
if (errors.length) process.exitCode = 1;
else if (process.argv.includes('--publish')) {
  if (pending.length) throw Error(`${pending.length} questions still require review`);
  fs.writeFileSync('lib/civil-admin-science-reviewed-explanations.json', JSON.stringify(explanations) + '\n');
}
