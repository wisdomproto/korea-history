import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {civilLanguageDirect} from './civil-language-review.mjs';
import {civilLanguageVisual} from './civil-language-visual.mjs';

const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const index = read('lib/pool-index.json');
const stems = Object.keys(index).filter(stem => /^(9급-|경찰공무원|소방공무원)/.test(stem) && /영어(?:구)?$/.test(stem));
const explanations = {};
const nationalReviews = {};
const nationalDrills = [];
const totals = [];
const pending = [];
const sourceGaps = [];
const grammarGuide='https://att.eduspa.com/EtcData/board/445/%EA%B8%B0%EB%84%98%EC%8B%A4%ED%95%B4%EC%84%A4%EC%A7%8016~24%EA%B0%95%280630%29.pdf';
const policeGuide='https://att.eduspa.com/EtcData/board/445/%EC%9D%B4%EB%8F%99%EA%B8%B0%20%EA%B3%B5%EA%B0%9C%ED%8A%B9%EA%B0%95%2821130101%29.pdf';
const externalPassages = {
  'um20150613:11': {source:'https://pmg.co.kr/user/co/testservice/20150613_seoul9/S_Exp_19.pdf#page=6', recovered:true},
  'p220140315:17': {source:'https://att.eduspa.com/EtcData/board/296/2014%201%EC%B0%A8%20%EA%B2%BD%EC%B0%B0%EA%B8%B0%EC%B6%9C%EC%98%81%EC%96%B4%ED%95%B4%EC%84%A4%EB%B0%8F%ED%95%B4%EC%84%9D_%EC%9D%B4%EB%8F%99%EA%B8%B0%EC%98%81%EC%96%B4.pdf#page=12',recovered:true},
  'p220130831:18': {source:grammarGuide+'#page=35',recovered:true},
  'p220130309:11': {source:'https://podiumgong.com/solve/2013-경찰-공채-1차-영어',recovered:true},
  'p220130309:18': {source:grammarGuide+'#page=34',recovered:true},
  'p220121020:19': {source:policeGuide+'#page=18',recovered:true},
  'p220120825:19': {source:policeGuide+'#page=17',recovered:true},
  'p220120225:19': {source:policeGuide+'#page=16',recovered:true},
  'p220110827:19': {source:'https://podiumgong.com/exams/2011-경찰-공채-2차-영어',recovered:true},
  'pv20190406:19': {source:'https://gongmoa.kr/papers/2019-소방-경채-생활영어', recovered:false, note:'20번 공통지문 원문 미확보. 정답과 문항 해설 확인. 원본 PDF 재게시 주소는 https://www.hankukgosi.co.kr/bbs/board.php?bo_table=problems&wr_id=573 (다운로드 접근 제한).'},
  'p220100410:19': {source:grammarGuide+'#page=30', recovered:true, note:'앨버타 예산 관련 공통지문 번역 확인.'},
  'p220100911:18': {source:grammarGuide+'#page=31', recovered:true, note:'뉴질랜드 담배 규제 관련 공통지문 번역 확인.'},
};
for (const stem of stems) {
  const meta = index[stem];
  const pool = JSON.parse(gunzipSync(fs.readFileSync(`public/exam-pools/${meta.id}.gz`)));
  const papers = read(`.exam-sources/pools/${stem}.json`);
  const links = new Map();
  for (const [name,,refs] of pool.concepts) for (const [paper,number,mask] of refs) {
    const key = `${paper}:${number}`;
    links.set(key, [...(links.get(key) ?? []), {name,mask}]);
  }
  const counts = {stem,questions:0,choices:0,reviewedChoices:0,linkedChoices:0,linkedQuestions:0,passages:0,reviewedPassages:0,explanations:0};
  for (const [p,paper] of papers.entries()) {
    if (pool.dates[p]?.[0] !== paper.exam_id) throw Error(`회차 불일치 ${stem}`);
    const reviews = [...(civilLanguageDirect[paper.exam_id] ?? []), ...(civilLanguageVisual[paper.exam_id] ?? [])];
    for (const q of paper.questions) {
      const key = `${paper.exam_id}:${q.number}`;
      const rows = reviews.filter(row => row[0] === q.number);
      const mask = rows.flatMap(row => row[1]).reduce((m,b) => m | (1<<b),0);
      const refs = links.get(`${p}:${q.number}`) ?? [];
      const summary = rows.filter(row => row[6] === 'summary' && [2,3,4,5].every(field => row[1].includes(field)));
      const selected = summary.length ? summary : rows.filter(row => row[3]);
      const body = [...new Set(selected.map(row => row[3]))].join('\n\n');
      counts.questions++;
      if (refs.length) counts.linkedQuestions++;
      if (body) {
        counts.explanations++;
        explanations[q.question_id] = body;
        if (paper.exam_id.startsWith('w9')) nationalReviews[key] = {title:selected[0][2],summary:body};
      } else pending.push({stem,key,field:'해설'});
      for (const c of q.choices) {
        const bit = 1 << (c.number+1);
        counts.choices++;
        if (mask & bit) counts.reviewedChoices++;
        else pending.push({stem,key,field:c.number});
        if (refs.some(ref => ref.mask & bit)) counts.linkedChoices++;
        else pending.push({stem,key,field:`선지 ${c.number} 연결`});
      }
      const missing = /공통지문 문제|지문 복원|지문 미 복원/.test(q.text) && !q.images?.length && !q.originalText;
      if (q.originalText || q.images?.length || missing) {
        counts.passages++;
        if (mask & 2) counts.reviewedPassages++;
        if (missing || !(mask & 2)) sourceGaps.push({stem,key,questionId:q.question_id,reviewed:!!(mask&2),...externalPassages[key]});
      }
      if (!paper.exam_id.startsWith('w9')) continue;
      for (const [,fields,,text,answer,other,mode] of rows) {
        if (mode === 'summary' || !answer || !other || answer.toLowerCase() === other.toLowerCase()) continue;
        if (text.split(answer).length !== 2) continue;
        const prompt = text.replace(answer,'___');
        if (prompt.toLowerCase().includes(answer.toLowerCase())) continue;
        nationalDrills.push({id:paper.exam_id,number:q.number,answer,other,prompt,mask:fields.reduce((m,f)=>m|(1<<f),0)});
      }
    }
  }
  totals.push(counts);
}
const write = (path,value) => fs.writeFileSync(path, JSON.stringify(value,null,1)+'\n');
write('lib/civil-english-reviewed-explanations.json',explanations);
write('lib/national-english-question-reviews.json',nationalReviews);
write('lib/national-english-reviewed-drills.json',nationalDrills);
write('.exam-sources/english-coverage-audit.json',{totals,pending,sourceGaps});
console.table(totals);
console.log({pending:pending.length,sourceGaps:sourceGaps.length,nationalDrills:nationalDrills.length});
