import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { manualAccounting, independentlyClassify } from './cert-accounting-individual-review.mjs';

const stems = ['전산회계-1급', '전산회계-2급', '전산세무-1급', '전산세무-2급'];
const sources = new Map();
for (const stem of stems) {
  const papers = JSON.parse(fs.readFileSync(new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url), 'utf8'));
  for (const paper of papers) for (const q of paper.questions) {
    const id = `${paper.exam_id}:${q.number}`;
    const content = { text: q.text, images: q.images, choices: q.choices };
    const hash = createHash('sha256').update(JSON.stringify(content)).digest('hex');
    sources.set(id, { q, hash });
  }
}
const root = new URL('../.exam-sources/accounting-blind-review/', import.meta.url);
const examDateSources=JSON.parse(fs.readFileSync(new URL('../lib/accounting-exam-date-sources.json',import.meta.url),'utf8'));
const accepted = new Map(), pending = [];
const visualApprovalFile=new URL('./cert-accounting-image-confirmed.json',import.meta.url);
const visualApprovals=fs.existsSync(visualApprovalFile)?JSON.parse(fs.readFileSync(visualApprovalFile,'utf8')):{};
const dualApprovalFile=new URL('./cert-accounting-image-dual-confirmed.json',import.meta.url);
const dualApprovals=fs.existsSync(dualApprovalFile)?JSON.parse(fs.readFileSync(dualApprovalFile,'utf8')):{};
const taxApprovalFile=new URL('./cert-accounting-tax-confirmed.json',import.meta.url);
const taxApprovals=fs.existsSync(taxApprovalFile)?JSON.parse(fs.readFileSync(taxApprovalFile,'utf8')):{};
const categories = ['text', 'tax', 'image', 'imageTax', 'invalid'];
const stats = {};
for (const category of categories) {
  const directory = new URL(`${category}/`, root);
  const files = fs.readdirSync(directory).filter(name => /\.(?:blind|pipe|partial\.\d+)\.result\.json$/.test(name));
  const totals = { batches: files.length, questions: 0, accepted: 0, mismatch: 0, unresolved: 0, invalid: 0 };
  for (const file of files) {
    const base=file.split('.')[0];
    const input = JSON.parse(fs.readFileSync(new URL(`${base}.input.json`, directory), 'utf8'));
    const results=JSON.parse(fs.readFileSync(new URL(file, directory),'utf8').replace(/^\uFEFF/, '')).records;
    const inputsById=new Map(input.map(q=>[q.id,q]));
    for (const model of results) {
      const original=inputsById.get(model.id), source=sources.get(model.id);
      totals.questions++;
      const reject = reason => {
        totals[reason]++;
        pending.push({ id: model.id, hash: model.hash, category, reason, model });
      };
      if (!source || original?.id!==model.id || original.hash!==model.hash || source.hash!==model.hash) { reject('invalid'); continue; }
      const dateEvidence=examDateSources[String(original.round)];
      const actualDate=dateEvidence?.date??original.date;
      if(original.date&&actualDate!==original.date){reject('invalid');continue;}
      if (model.status!=='solved') { reject('unresolved'); continue; }
      const q=source.q;
      if (/문제\s*오[류료]|모두\s*정답|복수\s*정답/.test(q.text??'') || category==='invalid') { reject('unresolved'); continue; }
      if (/기존\s*정답|정답\s*처리|[1-4]번.{0,20}정답|정답.{0,20}[1-4]번/.test(original.prompt??'')) { reject('unresolved'); continue; }
      if (model.answer!==q.correct_answer || q.choices.filter(choice=>choice.is_correct).length!==1 || !q.choices.some(c=>c.number===model.answer&&c.is_correct)) { reject('mismatch'); continue; }
      if (!Array.isArray(model.reasons) || model.reasons.length!==4 || model.reasons.some(reason=>typeof reason!=='string'||reason.trim().length<8) || new Set(model.reasons).size!==4 || model.study?.trim().length<20 || !model.topic || !model.evidence) { reject('invalid'); continue; }
      const modelSources=(model.sources??[]).map(source=>source.match(/\((https:\/\/[^)]+)\)$/)?.[1]??source);
      if (category==='tax'||category==='imageTax') {
        const official=modelSources.some(url=>/^https:\/\/(?:www\.)?(?:law\.go\.kr|nts\.go\.kr|moef\.go\.kr|mois\.go\.kr)\//i.test(url));
        if (!official || !actualDate) { reject('unresolved'); continue; }
        // Model-provided historical law citations require independent source-date checking before publishing.
        const approval=taxApprovals[model.id];
        if(approval?.hash!==model.hash||approval.date!==actualDate||!approval.sources?.length){reject('unresolved');continue;}
      }
      if (category==='image'||category==='imageTax') {
        // Require separately reviewed visual transcription; model matches are retained in the pending file.
        if(visualApprovals[model.id]!==model.hash){reject('unresolved');continue;}
      }
      if (manualAccounting(model.id,q)||independentlyClassify(q)||accepted.has(model.id))continue;
      const study = model.id==='h111011400:6'
        ? '감가상각누계액은 유형자산, 재고자산평가충당금은 재고자산, 대손충당금은 채권에서 차감한다. 사채할인발행차금은 사채 액면금액에서 차감하는 부채 조정계정이다.'
        : model.study;
      const reasons=model.id==='h311009100:15'?model.reasons.map((reason,index)=>index===1?'통지예금 이자의 법정 수입시기는 통지한 날이 아니라 인출일이다.':reason):model.reasons;
      const drill=model.drill;
      const declarative=body=>body?.length>=20&&!/[?？]|얼마인가|무엇인가|몇 개인가/.test(body);
      const drillBody=declarative(drill?.body)?drill.body:study;
      const validDrill=drill?.answer&&drill.distractor&&drill.answer!==drill.distractor&&drill.answer.length<=30&&drill.distractor.length<=30&&drillBody.split(drill.answer).length===2&&!drillBody.includes(drill.distractor)&&declarative(drillBody)&&!/[.。!?]/.test(drill.distractor);
      const evidence=category==='imageTax'?'blind-image-tax-checked':category==='tax'?'blind-tax-law-checked':category==='image'?'blind-image-visual-checked':'blind-model-context';
      const legalSources=taxApprovals[model.id]?.sources;
      accepted.set(model.id,{hash:model.hash,answer:model.answer,topic:model.topic,study,reasons,evidence,sources:legalSources??modelSources,basis:model.evidence,...(dualApprovals[model.id]?.hash===model.hash?{independentVisualReceipt:dualApprovals[model.id]}:{}),...(legalSources?{date:actualDate,dateSource:dateEvidence?.url}:{}),...(validDrill?{drill:[drillBody,drill.answer,drill.distractor]}:{})});
      totals.accepted++;
    }
  }
  stats[category]=totals;
}
const store = new URL('./cert-accounting-blind-verified.json', import.meta.url);
const records = Object.fromEntries(accepted);
const temp = new URL('./cert-accounting-blind-verified.json.tmp', import.meta.url);
fs.writeFileSync(temp, JSON.stringify(records,null,2)+'\n');
fs.renameSync(temp,store);
fs.writeFileSync(new URL('pending-results.json',root), JSON.stringify({stats,pending},null,2));
console.log(JSON.stringify({stats,accepted:accepted.size,acceptedChoices:accepted.size*4}));
