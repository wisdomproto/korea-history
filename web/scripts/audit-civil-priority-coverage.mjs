import fs from 'node:fs';
import {createHash} from 'node:crypto';

const root = '.exam-sources/pools/';
const subjects = ['헌법','경찰학개론','세법개론','회계학','교육학개론','소방학개론','소방관계법규','컴퓨터일반','정보보호론','교정학개론','회계원리','지방세법','관세법개론','간호관리','지역사회간호학','공중보건','보건행정','의료관계법규','응용역학개론','토목설계','건축계획','건축구조','전기이론','전기기기','기계일반','기계설계','재배학개론','식용작물','조림','임업경영','노동법개론','직업상담심리학개론','통계학개론','경제학개론','국제법개론','공직선거법','자료조직개론','정보봉사개론','전자공학개론','무선공학개론','통신이론','네트워크보안','정보시스템보안','안전관리론','재난관리론','환경공학개론','화학','화학공학일반','공업화학','조경학','조경계획및설계','조경계획및생태관리','지적측량','지적전산학개론','지적법규','선박일반','항해','자동차구조원리','PSAT언어논리','PSAT자료해석','PSAT상황판단','행정법','금융상식','우편','우편및금융상식','응급처치학개론','화학개론','수사','사회','수학','과학','물리','생물'];
const selected = process.argv.filter(arg => subjects.includes(arg));
const wanted = selected.length ? selected : subjects;
const aliases = {'컴퓨터일반':['계리직공무원-컴퓨터-일반.json'],'간호관리':['9급-지방직-공무원-서울시-간호관리8급.json'],'지역사회간호학':['9급-지방직-공무원-서울시-지역사회간호.json'],'자동차구조원리':['9급-지방직-공무원-서울시-자동차구조원리유공자.json'],'PSAT언어논리':['psat-언어논리.json'],'PSAT자료해석':['psat-자료해석.json'],'PSAT상황판단':['psat-상황판단.json'],'우편및금융상식':['계리직공무원-우편-및-금융상식.json'],'수학':['9급-지방직-공무원-서울시-수학지적.json'],'사회':['9급-지방직-공무원-서울시-사회유공자.json']};
const stems = fs.readdirSync(root).filter(name => !name.startsWith('관세사-') && wanted.some(subject => name.endsWith('-'+subject+'.json') || name.endsWith('-'+subject+'구.json') || aliases[subject]?.includes(name)));
const reviews = new Map();
function review(stem, id, number, answer, topic, reasons, term, alternative, prompt, study) {
  const key = `${stem}:${id}:${number}`;
  if (reviews.has(key)) throw Error(`Duplicate review ${key}`);
  if (!topic || !Array.isArray(reasons) || reasons.some(reason => !reason?.trim())) throw Error(`Incomplete review ${key}`);
  reviews.set(key,{answer,topic,reasons,term,alternative,prompt,study});
}
const reviewModules = fs.readdirSync(new URL('.',import.meta.url)).filter(name => /^civil-priority-.*\.mjs$/.test(name));
for (const name of reviewModules) {
  try { (await import(new URL(name,import.meta.url).href)).default(review); }
  catch (error) {
    if (process.argv.includes('--publish') || !(error instanceof SyntaxError)) throw error;
    console.log(`Review module still being written: ${name}`);
  }
}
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
const corrections = JSON.parse(fs.readFileSync('lib/civil-question-corrections.json','utf8').replace(/^\uFEFF/,''));
const correctQuestion = q => corrections[q.question_id] ? {...q, text:corrections[q.question_id].text??q.text,images:corrections[q.question_id].images===undefined?q.images:corrections[q.question_id].images, choices:corrections[q.question_id].choices, correct_answer:corrections[q.question_id].correct_answer} : q;
const all = stems.flatMap(stem => JSON.parse(fs.readFileSync(root + stem, 'utf8')).flatMap(paper => paper.questions.map(correctQuestion).map(q => ({stem, paper:paper.exam_id, q, key:`${stem.slice(0,-5)}:${paper.exam_id}:${q.number}`, signature:signature(q)}))));
const verifiedSignatures = new Map();
for (const entry of all) if (reviews.has(entry.key)) verifiedSignatures.set(entry.signature, reviews.get(entry.key));
// Combination questions use the statement-by-statement review in the correct
// option; the other choices explain which required statements were omitted.
function optionReasons(q, record) {
  if (record.study?.length && /^(qd|qc)/.test(q.question_id)) return record.reasons;
  const statements = q.choices.every(choice => !choice.text || /^[\sㄱ-ㅎ㉠-㉻①-⑳O○X×0-9,·()\-–→개명없음]+$/iu.test(choice.text)) && (q.images?.length || /(?:모두|몇 개|몇개|묶|조합|나열|순서|연결)/.test(q.text ?? ''));
  if (!statements || !q.choices.some(choice => /[ㄱ-ㅎ㉠-㉻]/u.test(choice.text ?? ''))) return record.reasons;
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
// Retain standalone learning content while keeping choice-only feedback in the
// exam explanations. Worked calculations and historical-law caveats stay in the notes.
function studyReasons(record) {
  if (Array.isArray(record.study) && record.study.length) return [...new Set(record.study)];
  const reasons = [...new Set(record.reasons)];
  const useful = reasons.filter(reason => {
    const text = reason.trim();
    if (/^(?:(?:[①②③④⑤]|\d번|이 (?:선지|보기)|해당 (?:선지|보기))(?:은|는|이|가)?\s*)?(?:정답이다|오답이다|맞다|틀리다|옳다|옳지 않다|해당하지 않는다|계산 결과와 다르다|정답이 아니다)\.?$/.test(text)) return false;
    if (/^(?:[일이삼사오육칠팔구십한두세네다섯여섯0-9]+\s*(?:개|가지|항목)|(?:[①②③④⑤ㄱ-ㅎ㉠-㉻·,\s]+))(?:(?:만|은|는|가|이)\s*)?(?:해당하지 않는다|해당한다|맞다|틀리다|틀렸다|부족하다|아니다|옳다|옳지 않다)\.?$/u.test(text)) return false;
    if (/^(?:제시된|해당|선지의|당시)\s*(?:수치|조건|기준|정답|조합|금액|계산값)\s*(?:은|는|이|가|과|와)?\s*(?:다르다|틀리다|맞지 않는다|일치하지 않는다)\.?$/u.test(text)) return false;
    return !text.endsWith(' 에서 구한 결과와 다르다.');
  });
  // Numerical distractors and bare statements of mismatch belong to the
  // question explanations. Keep the worked solution in the study notes.
  const standalone = useful.filter(reason => !/^(?:계산(?:값| 결과)?|산출값|수치|정답값|단위|부호)?\s*(?:불일치(?:이다)?|오류(?:이다)?|다르다|틀리다)\.?$/u.test(reason.trim()) && !/^(?:[\d,.~%㎡㎥ha원년일개본시간분]+\s*)+(?:은|는|이|가)\s*(?:계산(?:값| 결과|과정)?|제시(?:된)?\s*(?:값|수치|조건|기준)|시험(?:의)?\s*기준|정답|실제(?:값| 증가율)?)[^.]*\.$/u.test(reason.trim()) && !/^(?:.+?)\s*(?:은|는|이|가)\s*(?:이 문항의|제시된|시험 당시|해당)\s*(?:기준|정답|조합|묶음|수치|형태)(?:에|과|와|이|가)\s*(?:해당하지 않는다|일치하지 않는다|맞지 않는다|다르다)\.$/u.test(reason.trim()));
  return standalone.length ? standalone : useful.length ? useful : reasons;
}
const totals = Object.fromEntries(stems.map(stem => [stem, {questions:0, choices:0, reviewed:0, reviewedChoices:0, duplicates:0}]));
const errors = [], pending = [], explanations = {}, rows = {};
for (const {stem,paper,q,key,signature} of all) {
  const counts = totals[stem];
  counts.questions++; counts.choices += q.choices.length;
  const direct = reviews.get(key);
  const record = direct ?? verifiedSignatures.get(signature);
  if (!record) { pending.push({stem, key, question:q.text, images: [...(q.images??[]),...q.choices.flatMap(c=>c.images??[])].map(i=>i.url)}); continue; }
  if (!direct) counts.duplicates++;
  if (q.correct_answer !== record.answer || q.choices.length !== record.reasons.length) errors.push(`${key}: source key mismatch`);
  if (record.term || record.alternative || record.prompt) {
    if (!record.term || !record.alternative || record.term === record.alternative || record.prompt.split('___').length !== 2 || record.prompt.replace('___',record.term).split(record.term).length !== 2) errors.push(`${key}: invalid blank`);
  }
  counts.reviewed++; counts.reviewedChoices += record.reasons.length;
  if (explanations[q.question_id]) errors.push(`${key}: duplicate question ID`);
  explanations[q.question_id] = {answer:record.answer,reasons:optionReasons(q,record)};
  const poolRows = rows[stem.slice(0,-5)] ??= {};
  const target = poolRows[paper] ??= [];
  for (const reason of studyReasons(record)) target.push([q.number,[0,1,2,3,4,5],record.topic,reason,'','','summary']);
  if (record.term) target.push([q.number,[0],record.topic,record.prompt.replace('___',record.term),record.term,record.alternative]);
}
fs.writeFileSync('.exam-sources/civil-priority-coverage.json', JSON.stringify({totals,pending,errors},null,2));
console.log(JSON.stringify({totals,pending:pending.length,errors},null,2));
if (errors.length) process.exitCode=1;
else if(process.argv.includes('--publish')) {
  if(pending.length) throw Error(`${pending.length} questions still require review`);
  const explanationPath = 'lib/civil-priority-reviewed-explanations.json';
  const rowsPath = 'scripts/civil-priority-reviewed-rows.json';
  const priorExplanations = fs.existsSync(explanationPath) ? JSON.parse(fs.readFileSync(explanationPath,'utf8')) : {};
  const priorRows = fs.existsSync(rowsPath) ? JSON.parse(fs.readFileSync(rowsPath,'utf8')) : {};
  fs.writeFileSync(explanationPath,JSON.stringify({...priorExplanations,...explanations})+'\n');
  fs.writeFileSync(rowsPath,JSON.stringify({...priorRows,...rows})+'\n');
}
