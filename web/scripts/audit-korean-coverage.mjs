import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { directReviewedRows, visualReviewedRows } from './pool-study-review.mjs';
import { civilLanguageDirect } from './civil-language-review.mjs';
import { civilLanguageVisual } from './civil-language-visual.mjs';

const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const index = read('lib/pool-index.json');
const stems = Object.keys(index).filter(stem => /^(9급-|경찰공무원|소방공무원)/.test(stem) && /국어(?:구)?$/.test(stem));
const priorReviews = new Map();
for(const row of fs.readFileSync('scripts/national-option-review.tsv','utf8').split(/\r?\n/)){
  const [exam,number,field] = row.split('\t');
  if(!/^(g3|w9)/.test(exam))continue;
  const match = ['발문','지문','①','②','③','④'].indexOf(field);
  if(match<0)continue;
  const key = `${exam}:${number}`;
  priorReviews.set(key,(priorReviews.get(key)??0)|(1<<match));
}

const totals=[];
const pending=[];
const pendingPassages=[];
const noSource=[];
const reviewedExplanations={};
const verifiedExternalPassages = {
  'pk20190406:10': 'https://aurothy.com/exam/fire/2019/국어-공채 (printed 10–11)',
  'pk20190406:12': 'https://aurothy.com/exam/fire/2019/국어-공채 (printed 13–14)',
  'pk20190406:15': 'https://aurothy.com/exam/fire/2019/국어-공채 (printed 17–18)',
  'pk20190406:16': 'https://aurothy.com/exam/fire/2019/국어-공채 (printed 19–20)',
  'pk20200620:9': 'https://file.modoofire.com/board/tch_noti/20200621/20200621214140_7883.pdf (A, printed 9–11)',
  'pk20200620:11': 'https://file.modoofire.com/board/tch_noti/20200621/20200621214140_7883.pdf#page=11 (printed 12–13)',
  'pk20200620:12': 'https://file.modoofire.com/board/tch_noti/20200621/20200621214140_7883.pdf#page=12 (printed 14–15)',
  'pk20200620:14': 'https://file.modoofire.com/board/tch_noti/20200621/20200621214140_7883.pdf#page=15 (printed 17–18)',
  'pk20210403:9': 'https://aurothy.com/exam/fire/2021/국어-공채 (printed 9–10)',
  'pk20210403:10': 'https://aurothy.com/exam/fire/2021/국어-공채 (printed 11–12)',
  'pk20210403:11': 'https://aurothy.com/exam/fire/2021/국어-공채 (printed 13–14)',
  'pk20210403:13': 'https://aurothy.com/exam/fire/2021/국어-공채 (printed 16–17)',
  'pk20210403:15': 'https://aurothy.com/exam/fire/2021/국어-공채 (printed 19–20)',
  'pk20220409:10': 'https://www.dit.ac.kr/fs/index.php?idx=98&mode=fdn&num=2&pCode=reference (PDF pages 6–7; printed 10–11)',
  'pk20220409:13': 'https://www.dit.ac.kr/fs/index.php?idx=98&mode=fdn&num=2&pCode=reference (PDF pages 8–9; printed 14–15)',
  'pk20220409:16': 'https://www.dit.ac.kr/fs/index.php?idx=98&mode=fdn&num=2&pCode=reference (PDF page 10; printed 18–19)',
  'qn20090523:6': 'https://cbtnow.kr/시험/9급-지방직-국어/2009년/ (printed 6–7)',
  'qn20090523:14': 'https://cbtnow.kr/시험/9급-지방직-국어/2009년/ (printed 15–16)',
  'qn20100522:15': 'https://cbtnow.kr/시험/9급-지방직-국어/2010년/pdf/ (printed 15–16)',
  'qn20110613:13': 'https://cbtnow.kr/시험/9급-지방직-국어/2011년/pdf/ (printed 13–14; official date 2011-05-14)',
  'p620140315:13': 'https://podiumgong.com/exams/2014-경찰-공채-1차-국어 (printed 14)',
  'p620140830:14': 'https://podiumgong.com/exams/2014-경찰-공채-2차-국어 (printed 15)',
  'p620140830:15': 'https://podiumgong.com/exams/2014-경찰-공채-2차-국어 (printed 16)',

  'p620150214:8': 'https://podiumgong.com/exams/2015-경찰-공채-1차-국어 (printed 9)',
  'p620150214:12': 'https://podiumgong.com/exams/2015-경찰-공채-1차-국어 (printed 14)',

  'p620150530:6': 'https://podiumgong.com/exams/2015-경찰-공채-2차-국어 (printed 7)',
  'p620150530:7': 'https://podiumgong.com/exams/2015-경찰-공채-2차-국어 (printed 9)',
  'p620150530:8': 'https://podiumgong.com/exams/2015-경찰-공채-2차-국어 (printed 10)',
  'p620150530:9': 'https://podiumgong.com/exams/2015-경찰-공채-2차-국어 (printed 12)',

  'p620150919:5': 'https://podiumgong.com/exams/2015-경찰-공채-3차-국어 (printed 6)',
  'p620150919:16': 'https://podiumgong.com/exams/2015-경찰-공채-3차-국어 (printed 18)',
  'p620150919:17': 'https://podiumgong.com/exams/2015-경찰-공채-3차-국어 (printed 20)',

  'p620160319:14': 'korean-originals/p620160319.pdf#page=2',
  'p620160903:14': 'korean-originals/p620160903.pdf#page=2',
  'p620160903:15': 'korean-originals/p620160903.pdf#page=2',
  'p620160903:16': 'korean-originals/p620160903.pdf#page=2',
  'p620170318:14': 'korean-originals/p620170318.pdf#page=2',
  'p620170902:16': 'korean-originals/p620170902.pdf#page=3',
  'g320180407:19': 'https://www.pmg.co.kr/user/co/testservice/20180407_nation8/A_Exp_3.pdf#page=10',
  'g320060408:10': 'https://newbt.kr/question/image/8936',
  'g320030511:6': 'https://newbt.kr/시험/9급%20국가직%20공무원%20국어/2003년%205월%2011일%20(1회)',
  'pk20150418:19': 'https://www.scribd.com/document/940046550 (reconstructed printed 18–19)',
  'p620190427:11': 'https://att.eduspa.com/files/etc/190427/19%EB%85%841%EC%B0%A8_%EC%9D%BC%EB%B0%98%EA%B3%B5%EC%B1%84%2C%EC%A0%84%EC%9D%98%EA%B2%BD%ED%8A%B9%EC%B1%84%EB%AC%B8%EC%A0%9C.pdf#page=15',
  'p620210821:11': 'korean-originals/p620210821.pdf#page=2',
  'p620210821:12': 'korean-originals/p620210821.pdf#page=2',
  'p620210821:14': 'korean-originals/p620210821.pdf#page=3',
  'p620210821:15': 'korean-originals/p620210821.pdf#page=3',
  'p620200530:15': 'korean-originals/p620200530.pdf#page=2',
  'p620210306:14': 'korean-originals/p620210306.pdf#page=2',
  'p620200919:16': 'korean-originals/p620200919.pdf#page=3',
  'p620190831:18': 'korean-originals/p620190831.pdf#page=3',
  'p620181222:12': 'korean-originals/p620181222.pdf#page=2',
  'p620180901:11': 'korean-originals/p620180901.pdf#page=2',
  'p620180901:13': 'korean-originals/p620180901.pdf#page=2',
  'p620180901:14': 'korean-originals/p620180901.pdf#page=2',
  'p620180324:11': 'korean-originals/p620180324.pdf#page=1',
  'p620180324:12': 'korean-originals/p620180324.pdf#page=2',
  'p620180324:15': 'korean-originals/p620180324.pdf#page=2',
  'p620180324:16': 'korean-originals/p620180324.pdf#page=3',
};
for(const stem of stems){
  const meta=index[stem];
  const pool=JSON.parse(gunzipSync(fs.readFileSync(`public/exam-pools/${meta.id}.gz`)));
  const papers=read(`.exam-sources/pools/${stem}.json`);
  const links=new Map();
  for(const [name, ,refs] of pool.concepts)for(const [paper,number,mask] of refs){
    const key=`${paper}:${number}`;
    links.set(key,[...(links.get(key)??[]),{name,mask}]);
  }
  const counts={stem,questions:0,choices:0,linkedQuestions:0,linkedChoices:0,explicitReviewChoices:0,unverifiedChoices:0,passages:0,explicitReviewPassages:0,unverifiedPassages:0,noSourceQuestions:0};
  for(const [p,paper] of papers.entries()){
    if(pool.dates[p]?.[0]!==paper.exam_id)throw Error(`회차 불일치 ${stem}`);
    const reviewed=[...directReviewedRows(paper.exam_id),...visualReviewedRows(paper.exam_id)];
    for(const q of paper.questions){
      counts.questions++;
      if(!paper.exam_id.startsWith('g3')){
        // Use question-specific original review text. Shared study skills are
        // intentionally generalized for memorization, but feedback needs the actual case.
        const rows=[...(civilLanguageDirect[paper.exam_id]??[]),...(civilLanguageVisual[paper.exam_id]??[])]
          .filter(row=>row[0]===q.number&&row[1].some(field=>field>=2)&&row[3]);
        const completeRows=rows.filter(row=>[2,3,4,5].every(field=>row[1].includes(field)));
        const selected=completeRows.length?completeRows:rows;
        const unique=[...new Set(selected.map(row=>row[3]))];
        if(unique.length)reviewedExplanations[q.question_id]=unique.join('\n\n');
      }
      const refs=links.get(`${p}:${q.number}`)??[];
      if(refs.length)counts.linkedQuestions++;
      const ledgerMask=priorReviews.get(`${paper.exam_id}:${q.number}`)??0;
      const explicitMask=reviewed.filter(row=>row[0]===q.number).flatMap(row=>row[1]).reduce((mask,field)=>mask|(1<<field),ledgerMask);
      const passageImages=(q.images??[]).map(img=>img.url.split('/').at(-1));
      const sharedWithoutAttachment=/공통지문 문제/.test(q.text)&&!passageImages.length&&!q.originalText;
      const passageMissing=(paper.exam_id==="pk20150418"&&q.number===10)||sharedWithoutAttachment||/지문 복원이 되지 않았습니다|지문 미 복원|지문 복원 불가/.test(q.text)||passageImages.some(name=>{
        const file=`.exam-sources/pools/ocr/${name}.txt`;
        return fs.existsSync(file)&&/지문\s*미\s*복원|지문 복원 불가/.test(fs.readFileSync(file,'utf8'));
      });
      if(passageMissing){counts.noSourceQuestions++;noSource.push({stem,exam:paper.exam_id,number:q.number,references:refs.map(r=>r.name),sharedWithoutAttachment,externallyReviewed:!!verifiedExternalPassages[`${paper.exam_id}:${q.number}`],externalSource:verifiedExternalPassages[`${paper.exam_id}:${q.number}`]});}
      if(passageImages.length||q.originalText||sharedWithoutAttachment){
        counts.passages++;
        if(verifiedExternalPassages[`${paper.exam_id}:${q.number}`]||(!passageMissing&&(explicitMask&2)))counts.explicitReviewPassages++;
        else {
          counts.unverifiedPassages++;
          pendingPassages.push({stem,exam:paper.exam_id,number:q.number,stemText:q.text,images:q.images?.map(img=>img.url)??[],sourceTextAvailable:!!q.originalText,passageMissing,references:refs.map(ref=>ref.name)});
        }
      }
      for(const choice of q.choices){
        counts.choices++;
        const bit=1<<(choice.number+1);
        const concepts=refs.filter(ref=>ref.mask&bit).map(ref=>ref.name);
        if(concepts.length)counts.linkedChoices++;
        if(explicitMask&bit){counts.explicitReviewChoices++;continue;}
        counts.unverifiedChoices++;
        pending.push({stem,exam:paper.exam_id,number:q.number,choice:choice.number,stemText:q.text,optionText:choice.text,optionImages:choice.images?.map(img=>img.url)??[],concepts});
      }
    }
  }
  totals.push(counts);
}
// Printed question numbers are distinct from the archive's sequential route IDs.
// These gaps were confirmed by comparing every item in the two original booklets.
const archiveMissingItems=[
  {exam:"pk20150418",printed:[18],archiveQuestions:19,originalQuestions:20,source:"https://www.scribd.com/document/940046550",reviewed:true,note:"Recovered common story and missing question. Printed 8 and 10 lack full passages; printed 20 has a suggested but uncertain reconstruction in https://www.scribd.com/document/940046544."},
  {exam:"pk20181013",printed:[16],archiveQuestions:19,originalQuestions:20,source:"https://www.comcbt.com/xe/webhaesul/9957729",reviewed:true,passageRecovered:false,originalPdf:"https://www.hankukgosi.co.kr/bbs/board.php?bo_table=problems&wr_id=553",note:"Questions, choices and answer explanations verified; full shared passage remains inaccessible behind login."},
  {exam:"pk20190406",printed:[10,13,17,19],archiveQuestions:16,originalQuestions:20,source:"https://aurothy.com/exam/fire/2019/국어-공채",reviewed:true},
  {exam:"pk20200620",printed:[9,12,14,17],archiveQuestions:16,originalQuestions:20,source:"https://file.modoofire.com/board/tch_noti/20200621/20200621214140_7883.pdf",reviewed:true},
  {exam:"pk20210403",printed:[9,11,13,16,19],archiveQuestions:15,originalQuestions:20,source:"https://aurothy.com/exam/fire/2021/국어-공채",reviewed:true},
  {exam:"pk20220409",printed:[10,14,18],archiveQuestions:17,originalQuestions:20,source:"https://www.dit.ac.kr/fs/index.php?idx=98&mode=fdn&num=2&pCode=reference",reviewed:true},
  {exam:"qn20090523",printed:[6,15],archiveQuestions:18,originalQuestions:20,source:"https://cbtnow.kr/시험/9급-지방직-국어/2009년/pdf/",reviewed:true},
  {exam:"qn20100522",printed:[15],archiveQuestions:19,originalQuestions:20,source:"https://cbtnow.kr/시험/9급-지방직-국어/2010년/pdf/",reviewed:true},
  {exam:"qn20110613",printed:[13],archiveQuestions:19,originalQuestions:20,source:"https://cbtnow.kr/시험/9급-지방직-국어/2011년/pdf/",actualExamDate:"2011-05-14",reviewed:true},
  {exam:"g320030511",printed:[6],archiveQuestions:19,originalQuestions:20,source:"https://newbt.kr/시험/9급%20국가직%20공무원%20국어/2003년%205월%2011일%20(1회)"},
  {exam:"g320060408",printed:[10],archiveQuestions:19,originalQuestions:20,source:"https://www.comcbt.com/xe/webhaesul/9974384?page=870"},
  {exam:"g320180407",printed:[19],archiveQuestions:19,originalQuestions:20,source:"https://www.pmg.co.kr/user/co/testservice/20180407_nation8/A_Exp_3.pdf#page=10"},
  {exam:'p620140315',printed:[13],archiveQuestions:19,originalQuestions:20,source:'https://podiumgong.com/exams/2014-경찰-공채-1차-국어'},
  {exam:'p620140830',printed:[14],archiveQuestions:19,originalQuestions:20,source:'https://podiumgong.com/exams/2014-경찰-공채-2차-국어'},
  {exam:'p620150214',printed:[8,13],archiveQuestions:18,originalQuestions:20,source:'https://podiumgong.com/exams/2015-경찰-공채-1차-국어'},
  {exam:'p620150530',printed:[6,8,11],archiveQuestions:17,originalQuestions:20,source:'https://podiumgong.com/exams/2015-경찰-공채-2차-국어'},
  {exam:'p620150919',printed:[5,17,19],archiveQuestions:17,originalQuestions:20,source:'https://podiumgong.com/exams/2015-경찰-공채-3차-국어'},
  {exam:'p620160319',printed:[14],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620160319.pdf'},
  {exam:'p620160903',printed:[14,16,18],archiveQuestions:17,originalQuestions:20,source:'korean-originals/p620160903.pdf'},
  {exam:'p620170318',printed:[14],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620170318.pdf'},
  {exam:'p620170902',printed:[16],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620170902.pdf'},
  {exam:'p620210821',printed:[11,13,16,18],archiveQuestions:16,originalQuestions:20,source:'korean-originals/p620210821.pdf'},
  {exam:'p620200530',printed:[15],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620200530.pdf'},
  {exam:'p620210306',printed:[14],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620210306.pdf'},
  {exam:'p620200919',printed:[16],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620200919.pdf'},
  {exam:'p620190831',printed:[18],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620190831.pdf'},
  {exam:'p620190427',printed:[11],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620190427.pdf'},
  {exam:'p620181222',printed:[12],archiveQuestions:19,originalQuestions:20,source:'korean-originals/p620181222.pdf'},
  {exam:'p620180901',printed:[11,14,16],archiveQuestions:17,originalQuestions:20,source:'korean-originals/p620180901.pdf'},
  {exam:'p620180324',printed:[11,13,17,19],archiveQuestions:16,originalQuestions:20,source:'korean-originals/p620180324.pdf'},
];
const nextSubject={
  subject:'english',
  scope:'보유 공무원 영어 및 생활영어 기출',
  pools:Object.keys(index).filter(stem=>/^(9급-|경찰공무원|소방공무원)/.test(stem)&&/영어(?:구)?$/.test(stem)).map(stem=>{
    const meta=index[stem];
    const papers=read('.exam-sources/pools/'+stem+'.json');
    let explicitChoices=0, passageCount=0, explicitPassages=0;
    for(const paper of papers){
      const rows=[...directReviewedRows(paper.exam_id),...visualReviewedRows(paper.exam_id)];
      for(const q of paper.questions){
        const mask=rows.filter(row=>row[0]===q.number).flatMap(row=>row[1]).reduce((m,b)=>m|(1<<b),priorReviews.get(paper.exam_id+':'+q.number)??0);
        explicitChoices+=q.choices.filter(c=>mask&(1<<(c.number+1))).length;
        if(q.originalText||q.images?.length||/공통지문 문제/.test(q.text)){
          passageCount++;
          if(mask&2)explicitPassages++;
        }
      }
    }
    return {stem,questions:meta.questions,choices:meta.choices,linkedQuestions:meta.linked,explicitChoices,remainingChoices:meta.choices-explicitChoices,passageCount,explicitPassages,unreadImages:meta.unread};
  }),
  notice:'기존 검수 기록과 연결 상태의 초기 인벤토리이며, 원문 대조 및 실제 풀이 근거에 대한 재검수가 필요함.'
};
const report={totals,noSource,pending,pendingPassages,archiveMissingItems,nextSubject,notice:'개념 링크 및 기존 명시 검수 기록의 범위. 실제 풀이 가능성과 지문 원문 완전성은 별도 확인이 필요함.'};
fs.writeFileSync('.exam-sources/korean-coverage-audit.json',JSON.stringify(report,null,2));
fs.writeFileSync('lib/civil-korean-reviewed-explanations.json',JSON.stringify(reviewedExplanations,null,1)+'\n');
console.table(totals);
console.log(`미검증 선지 ${pending.length}개, 미검증 지문 ${pendingPassages.length}개, 원문 복원 표시 ${noSource.length}문항`);
