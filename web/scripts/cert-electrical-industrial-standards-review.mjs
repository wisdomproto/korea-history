import { reviewEngineerStandards } from './cert-electrical-engineer-standards-review.mjs';

const bank = [];
const direct = new Map();
function add(raw) {
  for (const line of raw.trim().split('\n')) {
    const [topic, terms, template, answer = '', other = ''] = line.trim().split('~');
    const body=template.replace('___',answer);
    const drill=answer&&other&&answer!==other&&body.split(answer).length===2;
    bank.push({topic,pattern:new RegExp(terms,'iu'),body,answer:drill?answer:'',other:drill?other:''});
  }
}
function explain(id,topic,body,visual=false){direct.set(id,{topic,body,visual});}
const normalize=value=>String(value??'').normalize('NFKC').replace(/\s+/g,' ').trim();
export const industrialStandardsFigures=new Set();
export function reviewIndustrialStandards(papers){
  const base=reviewEngineerStandards(papers);
  const rows={},unresolved=[],audits=[];
  for(const paper of papers){
    const out=rows[paper.exam_id]=[];
    for(const q of paper.questions.filter(q=>q.number>=81&&q.number<=100)){
      const id=paper.exam_id+':'+q.number;
      const fields=[[0,normalize(q.text)],...q.choices.map(c=>[c.number+1,normalize(c.text)])];
      const found=bank.flatMap(entry=>{
        const bits=fields.filter(([,v])=>v&&entry.pattern.test(v)).map(([bit])=>bit);
        return bits.length?[[q.number,bits,entry.topic,entry.body,entry.answer,entry.other,entry.answer?undefined:'summary']]:[];
      });
      found.push(...base.rows[paper.exam_id].filter(row=>row[0]===q.number));
      const selected=direct.get(id);
      if(selected){
        const correct=q.choices.find(c=>c.number===q.correct_answer);
        const bits=[0,...(q.images?.length?[1]:[]),...(correct?.images?.length?[correct.number+1]:[])];
        found.unshift([q.number,bits,selected.topic,selected.body,'','','summary']);
        if(selected.visual&&bits.length>1)industrialStandardsFigures.add(id);
      }
      if(!found.length)unresolved.push(id);
      out.push(...found);
      const covered=new Set(found.flatMap(row=>row[1]));
      audits.push({id,number:q.number,covered:[...covered],missing:fields.filter(([,v])=>v).map(([b])=>b).filter(b=>!covered.has(b)),images:(q.images?.length??0)+q.choices.reduce((n,c)=>n+(c.images?.length??0),0)});
    }
  }
  return {rows,unresolved,audits};
}
add(String.raw`
전기철도 급전과 가섭선~전기철도|전차선|가섭선|귀선로|급전선|조가선~전기철도에서 급전선은 변전소에서 전차선에 전력을 공급하고 귀선은 차량에서 돌아오는 전류의 경로이다. 조가선은 접촉전선을 지지하는 기능이다.
정상·고장 시 중성점 접지~전로의 중성점|중성점을 접지|보호 장치의 확실|보호장치의 확실~계통접지는 고장시 과전압 제한과 보호장치 동작 확보에 목적이 있다. 정상 부하전류를 대지로 흘려 전선을 절약하는 방법으로 사용할 수 없다.
직류 귀선의 레일~레일|귀선의|레일의 길이|이음매~직류철도 레일의 귀선 저항과 접속부를 적절하게 관리해 레일전위와 대지 누설전류, 전식 위험을 낮춘다.
전기기기 보호용 접지~외함접지|외함을 접지|외함 접지|2중 절연|이중절연~노출도전부의 보호접지, 자동 전원차단, 이중절연은 감전 보호의 주요 수단이다. 이중절연은 기본절연과 보조절연의 조합에 의해 보호한다.
관 보호와 부싱~관의 단구|전선 피복의 손상|관의 끝|부싱~전선관 단부에서 절연전선 피복이 손상되지 않도록 보호하는 부속품은 ___이다.~부싱~로크너트
전기기기 개폐 상태~개폐 상태|개폐상태|쇄정장치|자물쇠 장치|자연히 작동~격리용 개폐장치는 개폐 상태를 식별할 수 있어야 하며 불의의 동작을 방지하는 연동·잠금 등 보호가 필요하다.
발전소·변전소 계측~유온|고정자 온도|베어링.*온도|발전기.*전압|계측장치|기기의 운전상태~발전·변전설비는 전압/전류/전력·온도·회전수 등 상태량을 확인하고 용량·기기 종류별로 경보 또는 자동차단 보호를 둔다.
압력 설비의 안전~공기압축기|압력.*시험|압축공기장치|압력계~압력용기·배관에는 과압·누설 방지, 압력 계측 및 안전장치가 필요하다. 기기별 내압시험 조건은 해당 규정과 제품 기준을 확인한다.
지중함 시설~지중함|고인물|지중 전선로|지중전선로~지중함에는 기계적 강도, 침수 방지·배수 시설과 점검 접근성이 필요하며 케이블 접속부를 적절히 보호한다.
가공전선로 불평형 장력~불평형 장력|전가섭선.*인류|지지형|풍압에 의한 하중~지지물 형식은 전선의 인장하중, 풍압, 불평형 장력 및 경간 조건에 맞춰 선정한다. 인류형은 전선 인류부의 장력을 받는다.
보안통신설비~전력선 반송|반송전화|결합 필터|배류 선륜|지령장치~전력선 반송통신은 결합 콘덴서와 필터로 통신 주파수 성분을 결합하고 전력 주파수·서지로부터 통신 장치를 보호한다.
트롤리선~트롤리선|이동 기중기|접촉 전선~이동하는 전기기계에 전력을 공급하는 접촉전선은 ___이다. 접근방지·절연·유지관리 조건을 충족해야 한다.~트롤리선~접지도체
`);
explain('jw20200822:83','전기철도 급전선 용어','원본 규정 문구의 급전선은 변전소로부터 전차선 또는 직접접속 급전선에 이르는 전선이다.');
explain('jw20180304:100','강체방식 직류전차선로 - 2018년 기출','원본은 강체식 전차선로의 특정 높이가 지표상 5m 이상이어야 한다는 구 판단기준 문제이다. 현행 전기철도 KEC의 시설조건을 별도 확인한다.');
explain('jw20170305:84','지중전선 통신장해','지중전선로는 통신선에 누설전류 또는 유도작용 등의 장해가 발생하지 않도록 적절한 이격·보호를 확보한다.');
explain('jw20150816:97','구 종별접지 누전차단 조건','2015년 판단기준의 누전 자동차단 시간 0.5초 및 정격감도전류 조건에 관한 문항이다. 원문 오류 신고가 있고 현행 KEC 보호 조건은 별도 확인한다.');
explain('jw20120520:85','지중전선 통신장해','지중전선로에 의한 통신장해의 주요 경로는 누설전류·유도작용이다.');
explain('jw20120520:95','케이블 지락전류 - 2012년 구 규정','구 판단기준 제2종 접지저항 산정에 사용하던 비접지식 고압 케이블 지락전류 근사식은 I=1+((V/3)L′−1)/2이다. 현행 KEC에서 해당 계통의 보호 설계를 검토한다.',true);
explain('jw20100307:88','금속 수도관 접지극 - 2010년 구 규정','구 판단기준에서 안지름 75mm 이상 및 저항 2Ω 등 특정 조건을 다루었다. 현행 KEC의 접지극 재료·조건과 혼동하지 않는다.');
explain('jw20090301:94','전력선 반송 결합장치','원본 회로의 DR은 배류 선륜으로 전력주파수 성분을 대지 방향으로 흘리고 반송 주파수 신호 결합을 지원한다.',true);
explain('jw20080511:96','보안통신설비 - 2008년 구 규정','과거 판단기준에서 특고압 가공전선로 및 길이 5km 이상 고압 가공전선로의 보안 통신설비 조건을 출제했다. 현행 적용은 KEC 확인.');
explain('jw20080302:92','저압 옥내배선 - 2008년 구 규정','원본은 저압 옥내배선에 지름 1.6mm 연동선 또는 그에 상응하는 전선 요건을 제시한 과거 기준이다. 현행 KEC는 적용 상황과 도체 단면·허용전류를 확인한다.');
explain('jw20070304:97','과거 제2종 접지식','구 판단기준의 150/I Ω에서 I는 변압기 고압 또는 특고압 측의 1선 지락전류(A)이다. 현행 계통접지·보호접지 규정과 구분한다.',true);
explain('jw20020310:90','접지측 전선과 과전류 보호','원본의 3번은 접지측 전선 단독에 과전류 차단기를 놓은 예시다. 보호와 격리 장치 선정은 접지계통과 도체 종류에 따라 달라지며 PE는 정상 통전·분리용 도체로 취급하지 않는다.',true);
