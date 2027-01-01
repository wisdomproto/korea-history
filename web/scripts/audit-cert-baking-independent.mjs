import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const normalize = text => (text ?? '').normalize('NFKC').replace(/\s+/gu, ' ').trim();
const fingerprint = question => createHash('sha256').update(JSON.stringify([
  question.text, question.choices.map(choice => choice.text ?? '')
])).digest('hex');
const questionKey = question => JSON.stringify([
  normalize(question.text), question.choices.map(choice => normalize(choice.text)).sort()
]);
const groups = new Map();
const allQuestions = new Map();
const examDates = new Map();

for (const subject of ['제과기능사', '제빵기능사']) {
  for (const paper of read(`../.exam-sources/pools/${subject}.json`)) {
    for (const question of paper.questions) {
      const id = `${paper.exam_id}:${question.number}`;
      assert.ok(!allQuestions.has(id));
      assert.equal(question.choices.length, 4);
      allQuestions.set(id, question);
      examDates.set(id, paper.date);
      const images = Boolean(question.images?.length || question.choices.some(choice => choice.images?.length));
      const key = images ? id : questionKey(question);
      const group = groups.get(key) ?? { images, questions: [] };
      group.questions.push({ id, question });
      groups.set(key, group);
    }
  }
}

const evidence = new Map();
for (const entry of read('./cert-baking-independent-evidence.json')) {
  const question = allQuestions.get(entry.id);
  assert.ok(question, `Missing source ${entry.id}`);
  assert.equal(fingerprint(question), entry.fingerprint, `Changed source ${entry.id}`);
  assert.ok(entry.rationale.trim().length > 0);
  if (entry.choiceReasons) assert.ok(entry.choiceReasons.length === 4 && entry.choiceReasons.every(reason => typeof reason === 'string' && reason.trim().length > 0), `Invalid option reasons ${entry.id}`);
  const key = questionKey(question);
  assert.ok(!question.images?.length && !question.choices.some(choice => choice.images?.length), `Image needs independent review ${entry.id}`);
  assert.ok(!evidence.has(key), `Duplicate evidence group ${entry.id}`);
  assert.equal(question.choices.filter(choice => normalize(choice.text) === normalize(entry.answer)).length, 1);
  evidence.set(key, entry);
}

for (const entry of read('./cert-baking-image-independent-evidence.json')) {
  const question = allQuestions.get(entry.id);
  assert.ok(question && groups.get(entry.id)?.images, `Missing image source ${entry.id}`);
  assert.equal(fingerprint(question), entry.fingerprint, `Changed image question ${entry.id}`);
  const imageHash = createHash('sha256').update(JSON.stringify([
    question.images ?? [], question.choices.map(choice => choice.images ?? [])
  ])).digest('hex');
  assert.equal(imageHash, entry.imageFingerprint, `Changed image reference ${entry.id}`);
  assert.ok(entry.choiceReasons.length === 4 && entry.choiceReasons.every(reason => typeof reason === 'string' && reason.trim().length > 0), `Invalid image option reasons ${entry.id}`);
  assert.ok(!evidence.has(entry.id));
  evidence.set(entry.id, entry);
}
const counts = { verified: 0, conflict: 0, ambiguous: 0, pending: 0 };
const records = [];
let verifiedWithFourReasons = 0;
const fourReasonsCounts = { verified: 0, conflict: 0, ambiguous: 0 };
const adjudicatedWithSourceCounts = { verified: 0, conflict: 0, ambiguous: 0 };
for (const [key, group] of groups) {
  const entry = evidence.get(key);
  for (const { id, question } of group.questions) {
    const selected = entry ? question.choices.find(choice => group.images ? choice.number === entry.answerNumber : normalize(choice.text) === normalize(entry.answer)) : undefined;
    const sourceAnswer = question.correct_answer;
    const status = entry?.adjudication === 'ambiguous' ? 'ambiguous' : selected ? selected.number === sourceAnswer ? 'verified' : 'conflict' : 'pending';
    counts[status] += question.choices.length;
    const sourcedAdjudication = selected && entry.choiceReasons?.length === 4 && Boolean(entry.adjudication && entry.adjudicatedOn && entry.referenceCheckedOn && entry.references?.length && entry.references.every(ref => /^https?:\/\//.test(ref)));
    if (sourcedAdjudication) adjudicatedWithSourceCounts[status] += question.choices.length;
    if (selected && entry.choiceReasons?.length === 4) {
      fourReasonsCounts[status] += question.choices.length;
      if (status === 'verified') verifiedWithFourReasons += question.choices.length;
    }
    const result = { id, examDate: examDates.get(id), fingerprint: fingerprint(question), images: group.images, status };
    if (selected) {
      result.evidence = entry.id;
      result.sourceAnswer = sourceAnswer;
      result.reviewedAnswer = selected.number;
      result.rationale = entry.rationale;
      if (sourcedAdjudication) { result.adjudication = entry.adjudication; result.adjudicatedOn = entry.adjudicatedOn; result.references = entry.references; result.referenceCheckedOn = entry.referenceCheckedOn; }
      if (entry.choiceReasons) {
        const sourceChoices = allQuestions.get(entry.id).choices;
        result.choiceReasons = group.images ? entry.choiceReasons : question.choices.map(choice => entry.choiceReasons[sourceChoices.findIndex(sourceChoice => normalize(sourceChoice.text) === normalize(choice.text))]);
      }
    }
    if (result.choiceReasons) assert.ok(result.choiceReasons.every(reason => typeof reason === 'string'), `Unable to map ordered choices ${id}`);
    records.push(result);
  }
}
assert.equal(allQuestions.size, 4800);
assert.equal(counts.verified + counts.conflict + counts.ambiguous + counts.pending, 19200);
const unresolvedConflicts = { conflict: counts.conflict - adjudicatedWithSourceCounts.conflict, ambiguous: counts.ambiguous - adjudicatedWithSourceCounts.ambiguous };
const report = { totalChoices: 19200, distinctGroups: groups.size, counts, verifiedWithFourReasons, fourReasonsCounts, adjudicatedWithSourceCounts, unresolvedConflicts, records };
fs.writeFileSync(new URL('../.exam-sources/baking-independent-audit.json', import.meta.url), JSON.stringify(report, null, 2));
const sourceNotices = Object.fromEntries(records
  .filter(record => (record.status === 'conflict' || record.status === 'ambiguous') && record.adjudication)
  .map(record => [record.id, {
    examDate: record.examDate,
    fingerprint: record.fingerprint,
    status: record.status,
    sourceAnswer: record.sourceAnswer,
    reviewedAnswer: record.reviewedAnswer,
    choiceReasons: record.choiceReasons,
    clarification: record.choiceReasons.join(' '),
    adjudication: record.adjudication,
    adjudicatedOn: record.adjudicatedOn,
    references: record.references,
    referenceCheckedOn: record.referenceCheckedOn
  }]));
const correctionEvidence = {
  'j720080330:57': {
    originalStoredChoices: allQuestions.get('j720080330:57').choices.map(choice => choice.text),
    candidateChoices: ['카드뮴(cd)', 'P.C.B', '메틸알코올', '유기수은제'],
    candidateAnswer: 3,
    clarification: '동일 회차 자료의 파라티푸스는 외부 오류 제보에서 메틸알코올로 정정할 필요가 있다고 지적한다. CDC NIOSH 자료는 메탄올 중독과 시신경 손상·실명 연관을 확인한다. 원문은 확정되지 않았다.',
    sourceRecords: [
      'https://www.comcbt.com/cbt/page/4597/',
      'https://www.cdc.gov/Niosh/npg/npgd0397.html'
    ]
  },
  'j820070128:47': {
    originalStoredPrompt: allQuestions.get('j820070128:47').text,
    alternatePrompt: '성장촉진 작용을 하며 피부나 점막을 보호하고 부족하면 구각염이나 설염을 유발시키는 비타민은?',
    alternateAnswer: 3,
    sourceRecords: ['https://gichulkok.com/jeppang-gineungsa/2007-1/47']
  },
  'j720081005:48': {
    originalStoredPrompt: allQuestions.get('j720081005:48').text,
    alternatePrompts: [
      '흡수된 질소량이 11g, 소변 중의 질소량이 4g인 경우 생물가를 구한다.',
      '음식물 중 질소량 13g, 대변 중 질소량 0.7g, 소변 중 질소량 4g인 경우 생물가를 구한다.'
    ],
    clarification: '첫째 수정본은 약 64%, 둘째 수정본은 약 67%가 된다. 현재 저장 문장에 필요한 흡수 질소량이 누락되어 있어 원문 확인이 필요하다.',
    sourceRecords: [
      'https://ddadacbt.com/round.php?round_id=3527',
      'https://rlcnf.net/bbs/board.php?bo_table=confectionary&wr_id=768',
      'https://cbtbank.kr/exam/j720081005'
    ]
  },
  'j820020127:36': {
    originalStoredChoices: ['제품의 착색', '입자의 균질', '지방', '탄수화물'],
    corroboratedChoices: ['제품의 착색', '입자의 균질', '공기의 혼입', '불순물의 제거'],
    corroboratedAnswer: 1,
    corroboratedChoiceReasons: [
      '제품의 착색은 주로 굽기 중 마이야르 반응과 캐러멜화에 의해 생기므로 체질 목적과 거리가 멀다.',
      '체를 이용해 뭉친 가루를 풀고 입자 상태를 균일하게 한다.',
      '가루 사이에 공기가 들어가고 다른 재료와의 혼합이 쉬워진다.',
      '체보다 큰 이물질이나 덩어리를 제거한다.'
    ],
    sourceRecords: [
      'https://gichulkok.com/jeppang-gineungsa/2002-1/36',
      'https://cbtbank.kr/exam/j820020127'
    ]
  },
  'j820090118:43': {
    originalStoredChoices: allQuestions.get('j820090118:43').choices.map(choice => choice.text),
    alternateChoices: ['제과, 제빵에서 술을 사용하면 바람직하지 못한 냄새를 없앨 수 있다.', '양조주란 곡물이나 과실을 원료로 하여 효모를 발효시킨 것이다.', '증류주란 발효시킨 양조주를 증류한 것이다.', '혼성주란 증류주를 기본으로 정제당을 넣고 과실 등의 추출물로 향미를 낸 것으로 대부분 알코올 농도가 낮다.'],
    alternateAnswer: 4,
    sourceRecords: ['https://gichulkok.com/jeppang-gineungsa/2009-1/43']
  },
  'j720081005:39': {
    originalStoredChoices: allQuestions.get('j720081005:39').choices.map(choice => choice.text),
    alternateChoices: ['구조 형성', '껍질색 형성', '수분 보유', '단맛 부여'],
    alternateAnswer: 1,
    sourceRecords: ['https://ddadacbt.com/round.php?round_id=3527']
  },
  'j720081005:43': {
    originalStoredChoices: allQuestions.get('j720081005:43').choices.map(choice => choice.text),
    alternateChoices: ['비타민C', '설탕', '칼슘염', '식염'],
    alternateAnswer: 2,
    sourceRecords: ['https://ddadacbt.com/round.php?round_id=3527']
  }
};
for (const [id, correction] of Object.entries(correctionEvidence)) {
  assert.ok(sourceNotices[id], `Source correction needs matching adjudication ${id}`);
  sourceNotices[id].correctionEvidence = correction;
}
fs.writeFileSync(new URL('../.exam-sources/baking-source-notices.json', import.meta.url), JSON.stringify(sourceNotices, null, 2));
fs.writeFileSync(new URL('./cert-baking-source-notices.json', import.meta.url), JSON.stringify(sourceNotices, null, 2) + '\n');
console.log(JSON.stringify({ totalChoices: report.totalChoices, distinctGroups: report.distinctGroups, counts, verifiedWithFourReasons, fourReasonsCounts, adjudicatedWithSourceCounts, unresolvedConflicts }));
