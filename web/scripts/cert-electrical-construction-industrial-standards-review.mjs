import { reviewConstructionStandards } from './cert-electrical-construction-standards-review.mjs';

const bank = [];
const direct = new Map();
export const constructionIndustrialStandardsFigures = new Set();
export const constructionIndustrialStandardsInvalid = new Set();
function add(raw) {
  for (const line of raw.trim().split('\n')) {
    const [topic, pattern, template, answer = '', alternative = ''] = line.trim().split('~');
    const body = template.replace('___', answer);
    const drill = answer && alternative && answer !== alternative && body.split(answer).length === 2;
    bank.push({topic, pattern: new RegExp(pattern, 'iu'), body, answer: drill ? answer : '', alternative: drill ? alternative : ''});
  }
}
function explain(ids, topic, body, visual = false) {
  for (const id of ids.split(' ')) direct.set(id, {topic, body, visual});
}
const normalize = value => String(value ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim();

add(String.raw`
전기철도 급전선~전기철도.*급전선|궤전선|급전소|변전소.*전차선~전기철도용 급전선은 전기철도용 변전소에서 다른 변전소 또는 전차선에 이르는 전선을 뜻한다. 전차선은 차량에 직접 전력을 공급한다.
전력보안 릴레이 보안기~릴레이 보안기|RP1|자복성|최소 감도전류~릴레이 보안기는 전력보안통신 회로에 침입하는 위험 전압 또는 전류로부터 통신설비를 보호하는 기구이다. 자복성과 정격 조건은 기기 종류 및 구 시설 기준에 따라 구분한다.
전력선 반송 배류선륜~배류선륜|배류 선륜|DR은|배류중계~전력선 반송 결합장치의 DR은 ___이다. 전력 주파수 성분을 접지 측으로 흘리고 반송 주파수의 신호 결합을 지원한다.~배류선륜~결합 필터
강체식 전차선~강체방식|강체식|강체복선식|가공방식~강체식 전차선은 강체 도체를 이용해 차량의 집전장치에 전력을 공급하는 방식이다. 시설 높이·접근방지·이격은 적용 장소와 규정에 맞게 정한다.
급경사지 지지물~급경사지|좌굴하중|전선로의 이완~급경사지 전선로의 지지물은 불평형 장력과 풍압, 지반 하중에 견디도록 선정하고 붕괴·전도·좌굴 방지 조치를 한다.
케이블 트레이 분류~사다리형|통풍 채널형|바닥 밀폐형|통풍 밀폐형|케이블 트레이~케이블 트레이는 전선을 지지하는 구조로 사다리형, 통풍 채널형, 바닥 밀폐형 등으로 구분된다. 전선의 시공조건과 열 방출·재료를 고려한다.
콘크리트 매설 배선~콘크리트 안에는 전선|콘크리트에 매설|점검할 수 없는 은폐장소|목조 외의 조영물~매설한 관과 배선은 재료와 관 두께, 보호·접속·점검 가능성 등 조건을 확인한다. 콘크리트 속 전선의 접근이 불가능한 접속점을 피한다.
전기차 충전설비~전기 자동차 충전|전기자동차.*충전|충전장치.*자동차~전기차 충전설비는 전용회로와 정격에 적합한 보호장치를 이용하고 차량 접속용 충전 케이블을 선정한다. 임의 연장코드 사용을 피하며 충전설비 제조사 지침과 해당 규정을 준수한다.
분산전원 계통연계~연계한 전력 계통|분산형전원|분산전원|계통연계~분산전원의 계통연계에는 과·저전압, 주파수 이상, 계통 고장, 단독운전 등 보호기능과 안전한 분리 방식이 필요하다.
전선 접속 강도~전선의 세기|전선.*접속관|접속 방법이 잘못|압착식~접속부는 적정 접속기구를 사용하여 전기 저항 증가와 기계적 강도 저하를 최소화하고 절연·장력 조건을 충족한다.
전로의 절연 원칙~전로의 절연 원칙|반드시 절연|절연하여야~전로는 대지 및 다른 전로로부터 절연함이 원칙이며 계통 구성과 보호 목적으로 의도적으로 접지하는 부분은 이에 대응하는 규정상 예외가 있다.
변압기 극성~감극성|가극성|부극성|정극성~변압기 극성은 1차와 2차 유기기전력의 순간적인 방향 관계이다. 접속 시 전압이 합산되는 가극성과 감산되는 감극성을 극성시험으로 구분한다.
전기기기 접근 방호~사람이 쉽게 접촉|사람이 쉽게 출입|취급자 이외의 자가 출입|전폐형~충전부에 감전 위험이 생기지 않도록 외함·격벽·절연·접근 통제 등을 적용하고 위험 환경에는 적합한 보호구조를 갖춘 기기를 선정한다.
조상설비 목적~무효전력.*조정|조상설비|조상기|전류를 조정하는 설비|유효전력을 조정~계통의 전압 및 역률 조정을 위해 무효전력을 공급하거나 흡수하는 설비는 ___이다. 동기조상기, 전력용 커패시터, 리액터 등을 이용한다.~조상설비~부하 개폐기
고압 개폐기 잠금~자물쇠장치|자물쇠 장치|자연히 작동|개로조작을 방지~고압 이상의 개폐기에서 불의의 동작이 우려될 때 잠금 또는 연동 장치를 설치하고 부하전류가 흐를 때 개로할 수 없는 기기의 오조작을 방지한다.
전로 관등회로 구분~분기점으로부터.*안정기|스위치로부터.*안정기|관등회로~방전등 관등회로는 안정기 등 방전관에 필요한 전원을 제공하는 부분과 관등 사이의 회로를 말한다. 일반 전원측 배선과 구분하여 절연 및 전압 조건을 확인한다.
표시와 기기 정격~모선.*표시|상별.*표시|위험표시|정격전압~기기에는 정격 및 필요한 식별·위험 표시를 하여 조작과 유지보수 시 혼동을 방지한다. 활선 회로와 격리 회로를 식별한다.
`);
explain('nr20200822:87','전기철도 급전선 정의','전기철도용 급전선은 철도용 변전소에서 다른 변전소 또는 전차선까지 이어지는 전선이다.');
explain('nr20190921:99','전력보안통신 릴레이 보안기','원본 RP1은 자복성이 있는 릴레이 보안기다. 당시 문제는 전류용량 50A, 최소감도전류에서 응동시간 1사이클 이하, 교류 300V 이하 동작 및 최소감도전류 3A 이하의 조건을 제시했다.',true);
explain('nr20180304:100','강체방식 직류 전차선로 - 2018년 기출','당시 규정에서 강체방식 직류식 전기철도 전차선 높이 지표상 5m 이상인 경우 이외에는 사람이 쉽게 출입할 수 없는 전용부지에 시설해야 한다는 조건이다.');
explain('nr20170305:84 nr20120520:85','지중전선 통신장해','지중전선로가 기설 지중 약전류 전선로에 미치는 누설전류와 유도작용에 의한 통신장해를 줄이려면 충분히 이격하거나 적당한 방호조치를 해야 한다.');
explain('nr20120520:95','비접지 케이블 지락전류 - 2012년 구 규정','원문 구 판단기준의 근사식은 I = 1 + [(V/3)L′ − 1]/2 A이다. V는 공칭전압을 1.1로 나눈 값(kV), L′은 동일 모선에 접속된 케이블 선로 길이(km)이다. 과거 제2종 접지저항 산정식과 현행 KEC를 구분한다.',true);
explain('nr20100307:96','금속 수도관 접지극 - 2010년 구 규정','원본 구 기준은 내경 75mm 이상의 금속 수도관 또는 그 분기점에서 5m 이내인 곳에 접속하고, 수도관과 대지의 저항이 2Ω 이하이면 거리 제한의 예외를 인정하는 조건이다. 현행 접지극 및 본딩 규정과 구분한다.');
explain('nr20090301:96','전력선 반송통신 배류선륜','원본 결합장치에서 DR은 배류선륜이다. 전력 주파수 성분을 접지 방향으로 우회시키며 결합 필터로 반송 신호를 전송하도록 돕는다.',true);
explain('nr20080907:97','개폐기 불의 동작 방지','중력 등으로 자연 동작할 우려가 있는 고압·특고압 개폐기에 자물쇠장치나 기타 동작 방지장치를 둔다.');
explain('nr20080511:98','보안통신 전화설비 - 2008년 구 규정','당시 특정 특고압 가공전선로와 선로 길이 5km 이상의 고압 가공전선로에는 필요 장소에서 통화할 수 있도록 휴대용 또는 이동용 전력보안통신 전화설비를 시설한다는 조건이었다.');
explain('nr20080302:92','저압 옥내배선 굵기 - 2008년 구 규정','당시 저압 옥내배선은 지름 1.6mm 연동선 또는 그에 상응하는 전선 등 요건을 출제했다. 현행 KEC에서는 도체의 단면적, 사용조건, 허용전류 등을 확인한다.');

export function reviewConstructionIndustrialStandards(papers) {
  const base = reviewConstructionStandards(papers);
  const rows = {}, unresolved = [], audits = [];
  for (const paper of papers) {
    const out = rows[paper.exam_id] = [];
    for (const q of paper.questions.filter(q => q.number >= 81 && q.number <= 100)) {
      const id = paper.exam_id + ':' + q.number;
      const fields = [[0, normalize(q.text)], ...q.choices.map(c => [c.number + 1, normalize(c.text)])];
      const found = bank.flatMap(entry => {
        const bits = fields.filter(([, value]) => value && entry.pattern.test(value)).map(([bit]) => bit);
        return bits.length ? [[q.number, bits, entry.topic, entry.body, entry.answer, entry.alternative, entry.answer ? undefined : 'summary']] : [];
      });
      found.push(...base.rows[paper.exam_id].filter(row => row[0] === q.number));
      const selected = direct.get(id);
      if (selected) {
        const correct = q.choices.find(c => c.number === q.correct_answer);
        const bits = [0, ...(q.images?.length ? [1] : []), ...(correct?.images?.length ? [correct.number + 1] : [])];
        found.unshift([q.number, bits, selected.topic, selected.body, '', '', 'summary']);
        if (selected.visual) constructionIndustrialStandardsFigures.add(id);
      }
      if (!found.length) unresolved.push(id);
      out.push(...found);
      const covered = new Set(found.flatMap(row => row[1]));
      audits.push({id, number: q.number, covered: [...covered], missing: fields.filter(([, value]) => value).map(([bit]) => bit).filter(bit => !covered.has(bit)), images: (q.images?.length ?? 0) + q.choices.reduce((n,c) => n + (c.images?.length ?? 0), 0)});
    }
  }
  return {rows, unresolved, audits};
}
