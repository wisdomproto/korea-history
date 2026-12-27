import fs from 'node:fs';
import { civilAdminLawDirect, civilAdminLawReasons } from './civil-admin-law-review.mjs';

const root = '.exam-sources/pools/';
const stems = fs.readdirSync(root).filter(name => /^(?:9급-|소방공무원).*행정법총론(?:구)?\.json$/.test(name));
const pending = [];
const errors = [];
const explanations = {};
const totals = [];
for (const stem of stems) {
  const papers = JSON.parse(fs.readFileSync(root + stem, 'utf8'));
  const counts = { stem, questions: 0, choices: 0, reviewed: 0, reviewedChoices: 0, pendingImages: 0 };
  for (const paper of papers) for (const q of paper.questions) {
    counts.questions++;
    counts.choices += q.choices.length;
    const ref = `${paper.exam_id}:${q.number}`;
    const review = civilAdminLawReasons[ref];
    if (!review) {
      const images = [...(q.images ?? []), ...q.choices.flatMap(c => c.images ?? [])];
      if (images.length) counts.pendingImages++;
      pending.push({ ref, stem, images: images.map(img => img.url) });
      continue;
    }
    if (review.correct !== q.correct_answer || review.reasons.length !== q.choices.length) errors.push(`${ref}: answer or option count changed`);
    const rows = (civilAdminLawDirect[paper.exam_id] ?? []).filter(row => row[0] === q.number);
    if (!rows.some(row => row[6] === 'summary')) errors.push(`${ref}: missing summary`);
    for (const [, , , body, answer, other, mode] of rows) {
      if (mode !== 'summary' && (!answer || !other || !body.includes(answer) || answer === other)) errors.push(`${ref}: invalid blank ${answer}`);
    }
    counts.reviewed++;
    counts.reviewedChoices += review.reasons.length;
    explanations[q.question_id] = { answer: review.correct, reasons: review.reasons.map(reason => reason.replace(/^[①②③④]\s*/, '')) };
  }
  totals.push(counts);
}
const report = { totals, pending, errors };
fs.writeFileSync('.exam-sources/admin-law-coverage.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify({ totals, pending: pending.length, errors }, null, 2));
if (errors.length) process.exitCode = 1;
else if (process.argv.includes('--publish')) {
  if (pending.length) throw new Error(`${pending.length} questions still require review`);
  fs.writeFileSync('lib/civil-admin-law-reviewed-explanations.json', JSON.stringify(explanations) + '\n');
}
