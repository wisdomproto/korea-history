import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { manualAccounting, independentlyClassify, blindAccounting, adjudicatedAccounting } from './cert-accounting-individual-review.mjs';

const stems = ['전산회계-1급', '전산회계-2급', '전산세무-1급', '전산세무-2급'];
const files = [];
let total = 0;
const ids = new Set();
const lawCache=new URL('../.exam-sources/accounting-blind-review/law-source-cache/',import.meta.url);
const lawSnapshots=new Map(fs.existsSync(lawCache)?fs.readdirSync(lawCache).filter(name=>name.endsWith('.json')).map(name=>{const source=JSON.parse(fs.readFileSync(new URL(name,lawCache),'utf8').replace(/^\uFEFF/,''));return [source.url,{url:source.url,bodyUrl:source.bodyUrl,bodyHash:source.bodyHash,effectiveDate:source.effectiveDate}];}):[]);
const examDates=JSON.parse(fs.readFileSync(new URL('../lib/accounting-exam-date-sources.json',import.meta.url),'utf8'));
for (const stem of stems) {
  const papers = JSON.parse(fs.readFileSync(new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url), 'utf8'));
  const counts = { stem, questions: 0, choices: 0, independentlyVerified: 0, blindModelMatch: 0, blindImageVisualChecked: 0, blindTaxLawChecked: 0, blindImageTaxChecked: 0, adjudicatedMultipleAnswers: 0, adjudicatedWrongKey: 0, adjudicatedSourceAnnotation: 0, disputed: 0, pending: 0, sourceKeyInconsistent: 0, sourceMultipleAnswers: 0 };
  const records = [];
  for (const paper of papers) for (const q of paper.questions) {
    const id = `${paper.exam_id}:${q.number}`;
    const dateEvidence=examDates[String(Number(paper.exam_id.slice(5,-2)))];
    if (ids.has(id)) throw Error(`Duplicate question ID: ${id}`);
    ids.add(id);
    const adjudication=adjudicatedAccounting(id,q);
    const record = adjudication ?? manualAccounting(id,q) ?? independentlyClassify(q) ?? blindAccounting(id,q);
    const key = q.choices.filter(c => c.is_correct).map(c => c.number);
    const keyMatches = key.length === 1 && key[0] === q.correct_answer;
    const multipleAnswers = /문제\s*오[류료]|모두\s*정답|복수\s*정답/.test(q.text ?? '');
    const statusByEvidence = { 'blind-model-context':'blindModelMatch', 'blind-image-visual-checked':'blindImageVisualChecked', 'blind-tax-law-checked':'blindTaxLawChecked', 'blind-image-tax-checked':'blindImageTaxChecked' };
    const matchStatus = statusByEvidence[record?.evidence] ?? 'independentlyVerified';
    const status = adjudication ? (adjudication.evidence==='source-wrong-key-adjudicated'?'adjudicatedWrongKey':adjudication.evidence==='source-annotation-adjudicated'?'adjudicatedSourceAnnotation':'adjudicatedMultipleAnswers') : record ? (keyMatches && !multipleAnswers && record.answer === q.correct_answer ? matchStatus : 'disputed') : 'pending';
    counts.questions++;
    counts.choices += q.choices.length;
    counts[status] += q.choices.length;
    if (!keyMatches) counts.sourceKeyInconsistent++;
    if (multipleAnswers) counts.sourceMultipleAnswers++;
    const sourceContent = { text: q.text, images: q.images, choices: q.choices };
    records.push({
      id, questionId: q.question_id,
      ...(dateEvidence?{examDate:dateEvidence.date,examDateSource:dateEvidence.url}:{}),
      sourceHash: createHash('sha256').update(JSON.stringify(sourceContent)).digest('hex'),
      sourceAnswer: q.correct_answer, sourceKey: key, keyMatches, multipleAnswers,
      hasImages: Boolean(q.images?.length || q.choices.some(c => c.images?.length)),
      choices: q.choices.map((c, i) => ({
        number: c.number, sourceCorrect: c.is_correct, status,
        ...(record ? { independentCorrect: adjudication?adjudication.answers.includes(c.number):c.number === record.answer, reason: record.reasons[i] } : {})
      })),
      ...(record ? { topic: record.topic, evidence: record.evidence, study: record.study, sources: record.sources, ...(record.independentVisualReceipt?{independentVisualReceipt:record.independentVisualReceipt}:{}), ...(record.date?{lawDate:record.date}:{}), ...(record.sources?.length?{sourceSnapshots:record.sources.map(url=>lawSnapshots.get(url)).filter(Boolean)}:{}), ...(adjudication?{adjudicatedAnswers:adjudication.answers,sourceReportedAnswers:adjudication.sourceReportedAnswers,basis:adjudication.basis,...(adjudication.conditionalAnswer?{conditionalAnswer:adjudication.conditionalAnswer,excludeGradedTraining:true}:{})}:{}) } : {})
    });
  }
  total += counts.choices;
  console.log(JSON.stringify(counts));
  files.push({ counts, records });
}
if (total !== 23220) throw Error(`Unexpected count: ${total}`);
const output = new URL('../.exam-sources/accounting-individual-review.json', import.meta.url);
fs.writeFileSync(output, JSON.stringify({ total, files }, null, 2));
