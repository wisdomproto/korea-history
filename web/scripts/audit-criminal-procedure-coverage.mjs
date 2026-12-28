import fs from 'node:fs';
import {createHash} from 'node:crypto';
const criminalReviews = {};
function review(id, number, answer, topic, reasons, term, alternative, prompt) {
  const key = `${id}:${number}`;
  if (criminalReviews[key]) throw Error(`Duplicate review ${key}`);
  if (reasons.length !== 4 || reasons.some(reason => !reason.trim())) throw Error(`Incomplete review ${key}`);
  criminalReviews[key] = {answer, topic, reasons, term, alternative, prompt};
}

const reviewModules = ['civil-criminal-procedure-national.mjs', 'civil-criminal-procedure-national-extra.mjs', 'civil-criminal-procedure-intro.mjs', 'civil-criminal-procedure-police-recent.mjs', 'civil-criminal-procedure-police-old.mjs'];
for (const module of reviewModules) {
  const url = new URL(module, import.meta.url);
  if (!fs.existsSync(url)) {
    if (process.argv.includes('--publish')) throw Error(`Missing review module ${module}`);
    continue;
  }
  try { (await import(url.href)).default(review); } catch (error) {
    if (process.argv.includes('--publish') || !(error instanceof SyntaxError)) throw error;
    console.log(`Review module still being written: ${module}`);
  }
}
const root = '.exam-sources/pools/';
const stems = fs.readdirSync(root).filter(name => /형사소송법(?:개론)?\.json$/.test(name));
const normalize = text => String(text ?? '').normalize('NFC').replace(/[「」｢｣]/g, '').replace(/[‘’']/g, '').replace(/[”]/g, '').replace(/\s+/g, '').trim();
const digest = new Map();
function images(items) {
  return (items ?? []).map(item => {
    const path = root + 'ocr/' + item.url.split('/').at(-1);
    if (!digest.has(path)) digest.set(path, createHash('sha256').update(fs.readFileSync(path)).digest('hex'));
    return digest.get(path);
  });
}
function signature(q) {
  return JSON.stringify([normalize(q.text), images(q.images), q.correct_answer, q.choices.map(c => [normalize(c.text), images(c.images)])]);
}
const all = stems.flatMap(stem => JSON.parse(fs.readFileSync(root + stem, 'utf8')).flatMap(paper => paper.questions.map(q => ({stem, paper:paper.exam_id, q, key:`${paper.exam_id}:${q.number}`, signature:signature(q)}))));
const verifiedSignatures = new Map();
for (const entry of all) if (criminalReviews[entry.key]) verifiedSignatures.set(entry.signature, criminalReviews[entry.key]);
// Combination questions use the statement-by-statement review in the correct
// option; the other choices explain which required statements were omitted.
function optionReasons(q, record) {
  const statements = /(?:모두|몇 개|몇개|묶인|조합|나열|순서대로|연결)/.test(q.text ?? '') && q.choices.every(choice => !choice.text || /^[\sㄱ-ㅎ㉠-㉻①-⑳O○X×0-9,·()\-–개명없음]+$/iu.test(choice.text));
  if (!statements) return record.reasons;
  const correct = q.choices.find(choice => choice.number === q.correct_answer);
  const required = correct?.text?.match(/[ㄱ-ㅎ㉠-㉻]/g) ?? [];
  return q.choices.map(choice => {
    if (choice.number === q.correct_answer) return record.reasons.join(' ');
    const selected = choice.text?.match(/[ㄱ-ㅎ㉠-㉻]/g) ?? [];
    const missing = required.filter(label => !selected.includes(label));
    const extra = selected.filter(label => !required.includes(label));
    if (required.length && selected.length && (missing.length || extra.length)) {
      return [missing.length ? `${missing.join(', ')}이 빠져 있습니다.` : '', extra.length ? `${extra.join(', ')}은 이 문항에서 선택할 진술이 아닙니다.` : '', `정답 조합은 ${correct.text}입니다.`].filter(Boolean).join(' ');
    }
    return `이 문항의 정답은 ${correct?.text || `${q.correct_answer}번`}입니다. 정답 선지의 진술별 판단을 확인하세요.`;
  });
}
const totals = Object.fromEntries(stems.map(stem => [stem, {questions:0, choices:0, reviewed:0, reviewedChoices:0, duplicates:0}]));
const errors = [], pending = [], explanations = {}, rows = {};
for (const {stem,paper,q,key,signature} of all) {
  const counts = totals[stem];
  counts.questions++; counts.choices += q.choices.length;
  const direct = criminalReviews[key];
  const record = direct ?? verifiedSignatures.get(signature);
  if (!record) { pending.push({stem, key, question:q.text, images: [...(q.images??[]),...q.choices.flatMap(c=>c.images??[])].map(i=>i.url)}); continue; }
  if (!direct) counts.duplicates++;
  if (q.correct_answer !== record.answer || q.choices.length !== record.reasons.length) errors.push(`${key}: source key mismatch`);
  if (!record.term || !record.alternative || record.term === record.alternative || record.prompt.split('___').length !== 2 || record.prompt.replace('___',record.term).split(record.term).length !== 2) errors.push(`${key}: invalid blank`);
  counts.reviewed++; counts.reviewedChoices += record.reasons.length;
  if (explanations[q.question_id]) errors.push(`${key}: duplicate question ID`);
  explanations[q.question_id] = {answer:record.answer,reasons:optionReasons(q,record)};
  const target = rows[paper] ??= [];
  for (const reason of new Set(record.reasons)) target.push([q.number,[0,1,2,3,4,5],record.topic,reason,'','','summary']);
  target.push([q.number,[0],record.topic,record.prompt.replace('___',record.term),record.term,record.alternative]);
}
fs.writeFileSync('.exam-sources/criminal-procedure-coverage.json', JSON.stringify({totals,pending,errors},null,2));
console.log(JSON.stringify({totals,pending:pending.length,errors},null,2));
if (errors.length) process.exitCode=1;
else if(process.argv.includes('--publish')) {
  if(pending.length) throw Error(`${pending.length} questions still require review`);
  fs.writeFileSync('lib/civil-criminal-procedure-reviewed-explanations.json',JSON.stringify(explanations)+'\n');
  fs.writeFileSync('scripts/civil-criminal-procedure-reviewed-rows.json',JSON.stringify(rows)+'\n');
}
