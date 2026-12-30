// Direct reviews of all general hairdresser law questions, 2004–2011.
// Official law, 2026-12-31: https://www.law.go.kr/LSW/lsInfoP.do?lsId=001964
// Regulation: https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&efYd=20260714&lsiSeq=288139
// Penalties: https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1017998059
// Fines: https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1035447495
const definitions = `
kind|공중위생영업의 종류와 정의|공중위생영업은 여러 사람에게 위생관리를 제공한다. 숙박·목욕장·이용·미용·세탁·건물위생관리업을 포함하며 식당·학원·수영장·유기장 영업과 구분한다.|건물위생관리업|학원영업
purpose|공중위생관리법의 목적|공중이 이용하는 영업·시설의 위생관리를 통해 위생수준을 높여 국민의 건강증진을 이루는 법이다.|국민의 건강증진|영업자의 경제적 이익
scope|이용업과 미용업 업무범위|이용업은 머리카락·수염을 깎거나 다듬는 업무, 미용업은 얼굴·머리·피부·손발톱 등을 꾸미는 업무이다. 미용업은 일반·피부·손발톱·화장분장·종합으로 구분하며 업무범위는 보건복지부령에 따른다.|보건복지부령|대통령령
outside|영업소 밖 업무 예외|원칙은 신고한 영업소 내 업무이다. 질병 등으로 방문할 수 없는 고객, 의식 직전, 사회복지시설 봉사 등 법정 예외 및 관할 시장·군수·구청장이 인정한 특별한 사정이 있으면 가능하다. 고객 요청만으로 제한을 해제하지 않는다.
outPenalty|영업소 밖 업무 위반|법 제8조제2항의 제한을 위반한 영업소 외 업무는 제22조에 따른 과태료 상한 200만원 대상이다. 구 행정처분 기출의 1차 영업정지 1개월은 최신 별표 7과 대조한다.
success|영업자 지위승계|양도·상속·법인 합병·법정 인수 절차로 승계하는 자는 1개월 안에 관할 시장·군수·구청장에게 신고한다. 이용·미용업은 면허 요건이 있으며 무면허 상속인의 폐업신고는 별개이다.|1개월|6개월
succDocs|지위승계 신고 서류|양도의 근거는 양도계약서이고 상속의 근거는 상속인임을 입증하는 서류이다. 신고서·본인·시설·면허 확인 자료와 행정정보 공동이용 미동의 조건을 확인한다.
report|영업신고와 개설|해당 면허 및 시설·설비 기준을 갖추고 관할 시장·군수·구청장에게 영업신고를 한다. 신고, 국가기술자격 취득, 면허 발급은 별개이다.|영업신고|영업허가
reportDocs|영업신고 서류|영업시설·설비 개요, 위생교육 수료 및 면허 확인 자료는 신고에 필요하다. 국가기술자격증만으로 면허를 대체할 수 없고 재산세 납부 영수증은 신고 요건이 아니다.
change|영업 중요사항 변경신고|영업소 명칭·소재지, 법인의 대표자 성명, 기준 이상 면적 변경은 신고대상이다. 기출 면적 기준은 3분의 1 이상 증감이며 종사자·재산 변동 자체는 변경신고 대상이 아니다.
changePenalty|변경신고 위반 처분|구 기출은 명칭·면적 변경 미신고 1차 경고 또는 개선명령, 소재지 변경에는 영업정지 또는 폐쇄 등 시기별 답이 다르다. 현행 법 제20조는 중요사항 변경 미신고를 형사벌 대상으로 본다. 처분은 최신 별표 7을 확인한다.
license|미용사 면허 취득요건|2026년 법 제6조는 관련 학과 졸업·학위 취득, 법정 학교 미용 과정 1년 이상 이수, 국가기술자격 취득 등을 인정한다. 외국 미용학원 수료·실무경력·6개월 교육만으로 면허가 생기지 않는다.|1년 이상|6개월 이상
licenseAuthority|면허 발급·취소·정지 기관|2026년 법 제6조 및 제7조상 시장·군수·구청장이 미용사 면허 발급·취소·정지를 담당한다. 이전 법령의 발급기관과 구별한다.|시장·군수·구청장|시·도지사
licenseDisqual|면허 결격사유|현행 제6조는 피성년후견인, 법정 정신질환자(전문의 적합 인정 예외), 지정 감염병환자, 규정 약물중독자, 특정 취소 사유 후 1년 미경과자를 결격 대상으로 한다. 과거 간질·금치산자 표현은 구법이며 독감·당뇨병·암·전과 자체를 자동 결격으로 보지 않는다.
licenseReturn|면허증 반납 및 재교부|취소·정지 시 면허증은 관할 시장·군수·구청장에게 반납하고 정지기간 동안 보관한다. 분실·훼손·기재사항 변경은 재교부 대상이며 영업소 상호 변경은 영업신고 사항이다.|시장·군수·구청장|보건복지부장관
licenseDuplicate|면허증 대여·중복 및 정지|면허증 대여·차용·알선은 금지되고 현행 제20조 형사벌 대상이다. 구 기출 대여 1차 면허정지 3개월·2차 6개월 및 중복 면허 처리 기준은 최신 별표 7과 비교한다.
licenseCancel|면허취소 사유|국가기술자격 취소·면허정지기간 중 업무 등은 면허취소와 관련된다. 자격정지·면허정지·영업소 행정처분은 별개이고 특정 취소 사유에는 재취득 제한이 적용된다.
helper|면허와 업무보조|개설·업무는 원칙적으로 면허자에게 허용된다. 면허자의 감독을 받는 보조업무는 보건복지부령상 범위에 따르며 학원 수강이나 경력만으로 독립 시술 권한이 생기지 않는다.
`.trim();
const extra = `
edu|위생교육 대상과 시간|2026년 법 제17조 및 시행규칙 제23조는 공중위생영업자의 매년 위생교육과 3시간 교육을 규정한다.|3시간|8시간
eduRecords|교육결과 및 기록|위생교육 실시결과는 1개월 안에 관할 기관에 알리고 교육 관련 기록은 2년 이상 관리한다.|2년|1년
eduBefore|영업신고 전 위생교육|신고 예정자는 원칙적으로 미리 위생교육을 받으며 법정 부득이한 사유가 있으면 영업개시 후 6개월 내 이수할 수 있다.|6개월|1개월
eduRules|위생교육 운영과 제재|교육은 관련 법령·친절과 청결 소양·기술교육으로 구성하며 법정 교육실시단체가 운영한다. 교육 불이행 과태료 상한은 200만원이다. 구 차수별 경고·영업정지 일수는 최신 행정처분표와 비교한다.
hygiene|영업자의 위생관리 기준|고객에게 건강상 위해요인이 없도록 시설·설비를 위생적으로 관리한다. 소독한 기구와 미소독 기구는 분리 보관하고 일회용 면도날은 고객 한 사람에게만 사용한다. 위생기준은 보건복지부령에 따른다.|위해요인|영업이익
shave|일회용 면도날 관리|일회용 면도날은 한 사람에게만 사용하며 고객 간 재사용하지 않는다. 예전 1차 경고 등 처분 수치는 최신 별표 7을 확인한다.|한 사람|두 사람
notice|영업소 게시물·면허증|개설자 면허증·영업신고증·요금표 관련 게시 기준과 종업원 면허증 원본·영업시간표·인적사항표 등의 게시를 구별한다. 개설자 면허를 사본이나 자격증으로 대체하지 않는다.
facility|업소 시설·설비 기준|소독장비와 소독 전후 기구의 분리 보관용기를 갖추고 시설구획·환기·조명 등 위생기준을 지킨다. 과거 75룩스 조명도 수치는 최신 별표에서 확인한다.
sterile|법령상 기구 소독법|구 자비·증기·건열·자외선·석탄산수·크레졸 소독 문항은 당시 법정 수치이다. 현재 적용 시 최신 별표와 제품·장비 허가사항을 따른다. 단순 열탕은 포자를 모두 제거하는 멸균법과 구별한다.
medical|미용업과 의료행위|미용업은 의료행위·의료기기·의약품 사용 업무와 구분한다. 점 제거·수술·박피술 등은 의료법 적용 여부를 확인해야 한다. 무자격 안마·불법 의료행위는 관련 처분 대상이 된다.
fine|과태료 이의제기|질서위반행위규제법 제20조(2026년)는 과태료 통지일부터 60일 안에 해당 행정청에 서면 이의를 제기하도록 한다. 과거 기출 30일은 구 규정이다. 사전통지의 의견제출과 이의제기를 구별한다.
fineAmount|과태료 부과 대상|2026년 제22조의 이용·미용 위생관리 의무·영업소 밖 업무 제한·교육 위반은 과태료 상한 200만원, 보고 불이행·검사 거부·개선명령 위반 등은 300만원 상한이다. 과태료와 형사벌을 구별한다.
fineAuthority|과태료 처분권자|현행 제22조는 대통령령 기준으로 보건복지부장관 또는 시장·군수·구청장에게 부과·징수 권한을 준다. 일반 이용·미용 영업 관련 처분 기관은 관할 시·군·구이며 구 지방자치단체 전용 문항과 현재 조문을 구별한다.
penaltyHeavy|무신고 영업과 정지·폐쇄 위반 벌칙|2026년 제20조의 미용업 무신고 영업, 영업정지·시설 사용중지·폐쇄 명령을 무시한 영업은 징역 상한 1년 또는 벌금 상한 1천만원이다. 숙박업 무신고는 별도 규정이다.
penaltyReport|변경·지위승계 신고 위반 벌칙|2026년 제20조의 중요사항 변경 미신고·지위승계 미신고·건전한 영업질서 준수사항 위반은 징역 상한 6개월 또는 벌금 상한 500만원이다.
penaltyLicense|무면허 및 면허 대여 벌칙|2026년 제20조는 면허 대여·차용·알선, 취소·정지 중 업무, 무면허 개설·업무를 벌금 300만원 이하의 대상으로 정한다. 영업정지 중 영업과 구분한다.
hearing|행정처분과 청문|2026년 법 제12조에 따라 미용사 면허취소·면허정지 및 영업정지·시설 사용중지·영업소 폐쇄 명령에 앞서 청문 절차를 밟는다. 벌금·경고·개선명령은 이 조항의 대상과 구분한다.|청문|열람
inspect|보고·출입·검사|시·도지사 및 시장·군수·구청장은 필요한 경우 보고를 받거나 소속 공무원의 출입·검사·장부열람을 실시한다. 검사 공무원은 권한을 증명하는 증표를 제시한다.|증표|재산세 영수증
inspector|공중위생감시원의 직무|시설·설비, 영업자 준수사항, 위생지도·개선명령 이행을 확인한다. 세무행정·평가계획 수립·소비자 분쟁조정은 별개이다. 자격·임명·근거 규정은 최신 법과 시행령을 확인한다.
inspectorWhere|공중위생감시원과 명예감시원|보건복지부·시도·시군구 단위 감시원 배치가 출제된다. 읍면동을 별도 임명 단위로 보지 않는다. 위생 지도·계몽의 명예감시원과 행정권한 감시원을 구별한다.
inspectionRecord|검사 기록부 및 행정처분|구 기출 검사 기록부 미비치의 첫 처분은 경고이다. 출입·검사 기록관리와 보고 협조의무를 구분하고 현재 제재 기준은 최신 별표를 확인한다.
improve|위생 개선명령|시설·설비 및 위생관리 의무 위반은 개선명령 대상이다. 개선 기간을 고려하며 명령 자체 위반과 개별 신고 의무 위반을 구분한다.|개선명령|자격정지
suspend|영업정지·폐쇄|현행 제11조는 시장·군수·구청장이 사유에 따라 최대 6개월 영업정지·시설 사용중지 또는 폐쇄 등을 명할 수 있게 한다. 정지기간 영업 시 폐쇄명령이 가능하다.
close|폐쇄명령 후 조치|관계공무원은 간판·영업표지물 제거, 위법 업소 게시물 부착, 필수 기구·시설 봉인 등의 조치를 할 수 있다. 강제 시설 철거·손해배상 청구·일률적 출입봉쇄와 구분한다.
reopen|폐쇄 후 동일 장소 영업 제한|구 기출은 동일 장소·종류 영업 제한기간을 6개월로 물었다. 현재는 폐쇄 원인과 적용 법에 따른 제한요건을 법 제11조의4에서 확인한다.
reviewCycle|위생서비스 평가와 등급|2026년 시행규칙 제20조에 따라 평가는 원칙적으로 2년마다 실시하고 특수한 경우 주기를 달리한다. 녹색 최우수·황색 우수·백색 일반 등급을 구별한다.|2년|3년
reviewAuthority|위생서비스 평가 기관|시·도지사는 평가계획 수립, 시장·군수·구청장은 평가·등급 통보·공표를 담당한다. 전문기관·단체에 평가를 맡길 수 있고 평가 주기·등급·방법은 법령에 따른다.
reviewOutcome|위생평가 결과 활용|영업자에게 등급을 통보하고 기관이 공표한다. 우수 영업소 포상·위생감시 등급관리에 활용하며 우수등급만으로 감시가 모두 면제되는 것은 아니다.
fee|영업정지에 갈음하는 과징금|법정 사유가 있으면 영업정지 대신 과징금을 부과한다. 구 기출 상한 3천만원·전년도 1년 총매출액 기준은 현재 산정방식과 비교한다. 과징금·과태료·벌금은 별개이다.
tradeOrder|건전한 영업질서 위반|불법 음란행위 제공·알선, 무자격 안마·의료행위 등은 관련 법령 및 행정처분 대상이다. 구 기출의 영업정지 개월·개선명령은 최신 처분기준과 대조한다.
publicAir|공중이용시설 위생|구 공중이용시설 위생관리의 항목에는 실내공기 관리가 포함되었다. 관계법령 개정에 따라 적용범위가 바뀌므로 공중위생영업 시설 기준과 구분한다.
org|공중위생영업자 단체와 위탁|공중위생·국민보건 향상과 건전한 영업 발전을 도모하기 위한 영업자 단체 및 관계 전문기관에 일부 업무를 맡기는 제도가 있다. 업계 이익 확대 자체가 목적이 아니다.
twin|양벌규정|업무 관련 위반행위를 한 행위자 처벌과 함께 법인·개인 사업주에게도 벌금형을 적용하는 양벌규정이다. 상당한 주의·감독에 관한 법정 예외가 있다.|양벌규정|과태료
`.trim();
const mappings = {
 jc20111009: 'kind outside penaltyReport org licenseDisqual fineAmount license sterile notice edu',
 jc20110731: 'changePenalty hearing shave eduBefore report hygiene penaltyLicense fineAuthority org licenseReturn',
 jc20110417: 'success kind suspend notice licenseAuthority shave edu license changePenalty fineAmount',
 jc20110213: 'license change outside fee licenseReturn success helper facility penaltyHeavy eduRules',
 jc20101003: 'licenseReturn edu penaltyHeavy hearing fine licenseDuplicate inspector penaltyReport notice kind',
 jc20100711: 'licenseDuplicate licenseAuthority reopen licenseReturn licenseReturn reviewOutcome licenseDisqual eduBefore fine inspect',
 jc20100328: 'notice licenseDuplicate kind licenseReturn eduRules report outside facility reviewOutcome outPenalty',
 jc20100131: 'fineAmount outside licenseDisqual fineAuthority inspectorWhere fine notice tradeOrder reportDocs eduBefore',
 jc20090927: 'shave reviewCycle eduRules penaltyLicense fine inspector notice facility hearing licenseReturn',
 jc20090712: 'outside helper kind notice license eduRecords licenseDuplicate inspectionRecord improve shave',
 jc20090329: 'fine inspector close suspend facility reviewAuthority success org hearing tradeOrder',
 jc20090118: 'twin eduRules license licenseDisqual fine tradeOrder licenseCancel penaltyLicense succDocs hygiene',
 jc20081005: 'outside fineAmount fine hearing close penaltyHeavy inspect purpose licenseReturn tradeOrder',
 jc20080713: 'sterile edu changePenalty inspectionRecord report fine eduBefore purpose outPenalty reportDocs',
 jc20080330: 'change change fee edu hygiene fine notice inspect licenseAuthority licenseDuplicate',
 jc20080203: 'outside hearing eduRecords licenseDuplicate tradeOrder shave hygiene licenseCancel licenseReturn reopen',
 jc20070916: 'success close penaltyHeavy hygiene penaltyLicense inspector hygiene edu inspect report',
 jc20070715: 'scope changePenalty kind license edu kind inspectionRecord hygiene reopen licenseCancel',
 jc20070401: 'sterile licenseDisqual outPenalty hearing reviewAuthority scope inspector eduRules success purpose',
 jc20070128: 'succDocs licenseDisqual hearing fineAuthority outPenalty publicAir hygiene close changePenalty licenseCancel',
 jc20061001: 'facility suspend inspectionRecord penaltyHeavy reportDocs eduRecords notice licenseAuthority hearing fee',
 jc20060716: 'licenseDisqual close eduRules eduRecords inspectorWhere hearing penaltyHeavy fine inspect reopen',
 jc20060402: 'notice scope licenseDuplicate facility edu inspector kind reviewCycle penaltyReport fine',
 jc20060122: 'hearing edu changePenalty eduRules improve hygiene outPenalty penaltyHeavy reviewAuthority facility',
 jc20051002: 'scope eduRecords fine fineAuthority success org edu tradeOrder shave facility',
 jc20050717: 'eduBefore penaltyHeavy licenseReturn inspector hygiene licenseDisqual fineAmount report inspector close',
 jc20050403: 'reopen fine sterile penaltyHeavy licenseAuthority purpose hearing changePenalty eduRules notice',
 jc20050130: 'improve licenseDisqual close reopen licenseReturn scope changePenalty eduRules eduRules licenseDisqual',
 jc20041010: 'success reopen kind penaltyLicense fine medical notice report hygiene license',
 jc20040718: 'licenseReturn license reviewAuthority inspectorWhere outside close fineAmount change hearing reviewCycle',
 jc20040404: 'licenseDuplicate suspend close hearing penaltyHeavy penaltyLicense fineAmount inspect licenseCancel reviewAuthority',
 jc20040201: 'licenseDuplicate shave suspend reopen penaltyHeavy fineAmount fineAmount reviewOutcome edu fine',
};
const bank = new Map([definitions, extra].join('\n').split('\n').map(line => {
 const [id,title,body,answer='',other=''] = line.split('|');
 if (!id || !body) throw new Error(`Invalid lesson: ${line}`);
 return [id,{title,body,answer,other}];
}));

export function reviewBeautyGeneralLaw(papers) {
 const rows = {};
 for (const paper of papers) {
  const ids = mappings[paper.exam_id]?.split(/\s+/);
  if (!ids || ids.length !== 10) throw new Error(`Missing hairdresser law review: ${paper.exam_id}`);
  rows[paper.exam_id] = paper.questions.filter(q => q.number >= 51 && q.number <= 60).map(q => {
   const lesson = bank.get(ids[q.number-51]);
   if (!lesson) throw new Error(`Missing reviewed law lesson: ${paper.exam_id}:${q.number}`);
   const {title,body,answer,other} = lesson;
   const validDrill = answer && other && body.split(answer).length === 2 && !/구 (?:기출|규정)|과거|2004~2005년/.test(body);
   const correct = q.choices.find(choice => choice.is_correct)?.number;
   const positions = [0,...(q.images?.length ? [1] : []),...(correct ? [correct+1] : [])];
   return [q.number,positions,title,body,validDrill?answer:'',validDrill?other:'',validDrill?undefined:'summary'];
  });
 }
 return rows;
}
