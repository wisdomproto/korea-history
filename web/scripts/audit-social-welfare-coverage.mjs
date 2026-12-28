import fs from 'node:fs';
import {createHash} from 'node:crypto';
const welfareReviews = {};
const topicAliases = {
  '사회복지사의 역할': ['사회복지사 역할'],
  '사회복지의 개념': ['사회복지 개념'],
  '사회복지실천 면접기술': ['면접기술','면접 의사소통 기술'],
  '사회복지실천 관계원칙': ['비에스텍 관계 원칙','비에스텍의 관계원칙'],
  '사회복지사 윤리강령': ['사회복지사 윤리'],
  '사회복지 조사설계': ['사회복지조사 설계'],
  '사회복지 급여 형태': ['사회복지급여 방식','급여 형태와 바우처','길버트·스펙트 급여형태'],
  '사회보험과 공공부조': ['공공부조와 사회보험'],
  '복지국가 발달이론': ['복지국가 발달 이론'],
  '잔여적·제도적 복지': ['제도적 복지와 잔여적 복지'],
  '보편주의와 선별주의': ['선별주의와 보편주의','선별적·보편적 복지'],
  '정책결정 모형': ['정책결정모형','사회복지 정책결정모형'],
  '영국 구빈법 역사': ['영국 빈민법 역사','영국 구빈법 연표'],
  '한국 사회복지 입법 역사': ['한국 사회복지법 역사'],
  '자선조직협회와 인보관 운동': ['자선조직협회와 인보관'],
  '아동복지서비스 유형': ['아동복지 서비스 분류'],
  '아동학대 신고의무': ['아동학대 신고의무자'],
  '노인복지시설': ['노인복지시설 분류','노인복지시설 유형'],
  '노인복지제도': ['노인복지 제도','노인복지 정책'],
  '노인장기요양보험 기본원칙': ['노인장기요양보험 급여 원칙'],
  '로스만 지역사회복지 실천모델': ['지역사회복지 실천모델','로스만 지역사회복지 모델','로스만 지역사회복지 모형'],
  '국민기초생활보장제도': ['국민기초생활보장','국민기초생활보장법'],
  '국민기초생활보장 급여': ['기초생활보장 급여와 부양의무자','기초생활보장법 급여 원칙'],
  '국민기초생활보장 용어': ['기초생활보장법 주요 용어'],
  '드림스타트': ['드림스타트 사업'],
  '노후소득보장': ['노후소득보장 제도'],
  '공공부조의 원리': ['공공부조 원리','공공부조 기본원리'],
  '사례관리': ['사례관리의 개념'],
  '강점관점': ['강점관점 모델'],
  '과제중심모델': ['과제중심 모델'],
  '사회복지행정 조직이론': ['사회복지 조직이론'],
  '로마니쉰 사회복지 개념 변화': ['로마니신 사회복지 변화'],
  '매슬로우 욕구위계론': ['매슬로우 욕구이론'],
};
const canonicalTopic = new Map(Object.entries(topicAliases).flatMap(([topic,aliases]) => aliases.map(alias => [alias,topic])));

function review(id, number, answer, topic, reasons, term, alternative, prompt) {
  const key = `${id}:${number}`;
  if (welfareReviews[key]) throw Error(`Duplicate review ${key}`);
  if (reasons.length !== 4 || reasons.some(reason => !reason.trim())) throw Error(`Incomplete review ${key}`);
  welfareReviews[key] = {answer, topic:canonicalTopic.get(topic) ?? topic, reasons, term, alternative, prompt};
}

const reviewModules = ['civil-social-welfare-national-recent.mjs','civil-social-welfare-national-old.mjs','civil-social-welfare-local-recent.mjs','civil-social-welfare-local-old.mjs','civil-social-welfare-local-extra.mjs','civil-social-welfare-seoul.mjs'];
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
const stems = fs.readdirSync(root).filter(name => /사회복지학개론\.json$/.test(name));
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
for (const entry of all) if (welfareReviews[entry.key]) verifiedSignatures.set(entry.signature, welfareReviews[entry.key]);
// Combination questions use the statement-by-statement review in the correct
// option; the other choices explain which required statements were omitted.
function optionReasons(q, record) {
  const statements = q.choices.every(choice => !choice.text || /^[\sㄱ-ㅎ㉠-㉻①-⑳O○X×0-9,·()\-–→개명없음]+$/iu.test(choice.text)) && (q.images?.length || /(?:모두|몇 개|몇개|묶|조합|나열|순서|연결)/.test(q.text ?? ''));
  if (!statements) return record.reasons;
  const correct = q.choices.find(choice => choice.number === q.correct_answer);
  const required = correct?.text?.match(/[ㄱ-ㅎ㉠-㉻]/g) ?? [];
  return q.choices.map(choice => {
    if (choice.number === q.correct_answer) return record.reasons.join(' ');
    const selected = choice.text?.match(/[ㄱ-ㅎ㉠-㉻]/g) ?? [];
    const missing = required.filter(label => !selected.includes(label));
    const extra = selected.filter(label => !required.includes(label));
    if (required.length && selected.length && required.length === selected.length && !missing.length && !extra.length) {
      return `순서가 다릅니다. 올바른 순서는 ${correct.text}입니다. ${record.reasons.join(' ')}`;
    }
    if (required.length && selected.length && (missing.length || extra.length)) {
      return [missing.length ? `${missing.join(', ')}이 빠져 있습니다.` : '', extra.length ? `${extra.join(', ')}은 이 문항에서 선택할 진술이 아닙니다.` : '', `정답 조합은 ${correct.text}입니다. ${record.reasons.join(' ')}`].filter(Boolean).join(' ');
    }
    return `이 문항의 정답은 ${correct?.text || `${q.correct_answer}번`}입니다. ${record.reasons.join(' ')}`;
  });
}
const totals = Object.fromEntries(stems.map(stem => [stem, {questions:0, choices:0, reviewed:0, reviewedChoices:0, duplicates:0}]));
const errors = [], pending = [], explanations = {}, rows = {};
for (const {stem,paper,q,key,signature} of all) {
  const counts = totals[stem];
  counts.questions++; counts.choices += q.choices.length;
  const direct = welfareReviews[key];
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
fs.writeFileSync('.exam-sources/social-welfare-coverage.json', JSON.stringify({totals,pending,errors},null,2));
console.log(JSON.stringify({totals,pending:pending.length,errors},null,2));
if (errors.length) process.exitCode=1;
else if(process.argv.includes('--publish')) {
  if(pending.length) throw Error(`${pending.length} questions still require review`);
  fs.writeFileSync('lib/civil-social-welfare-reviewed-explanations.json',JSON.stringify(explanations)+'\n');
  fs.writeFileSync('scripts/civil-social-welfare-reviewed-rows.json',JSON.stringify(rows)+'\n');
}
