export type StudySource = {label:string;url:string};
type StudyChapter = {html:string;sources:StudySource[]};

export const studySources:Record<string,StudySource[]> = {
 korean:[
  {label:"국립국어원 한국어 어문 규범",url:"https://www.korean.go.kr/kornorms/m/m_regltn.do?regltn_code=0002"},
  {label:"국립국어원 표준국어대사전",url:"https://stdict.korean.go.kr/"},
  {label:"국어의 문법론 (KOCW)",url:"https://www.kocw.net/home/search/kemView.do?kemId=1104451"},
  {label:"인사혁신처 국어·영어 출제기조 안내",url:"https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?cntId=3753&mode=view"},
  {label:"국립국어원 공공언어 바로 쓰기",url:"https://www.korean.go.kr/front/etcData/etcDataView.do?etc_seq=699"},
 ],
 english:[
  {label:"British Council 중급 문법",url:"https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2"},
  {label:"인사혁신처 국어·영어 출제기조 안내",url:"https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?cntId=3753&mode=view"},
 ],
 "admin-law":[
  {label:"국가법령정보센터",url:"https://www.law.go.kr/"},
  {label:"법제처 행정기본법 해설서",url:"https://moleg.go.kr/board.es?act=view&bid=0007&list_no=138550&mid=a10404000000"},
  {label:"대법원 법고을 판례 검색",url:"https://lx.scourt.go.kr/search/total"},
 ],
 "admin-pa":[
  {label:"행정학개론 (건국대학교 KOCW)",url:"https://www.kocw.net/home/search/kemView.do?kemId=675917"},
  {label:"한국민족문화대백과사전 행정학",url:"https://encykorea.aks.ac.kr/Article/E0062855"},
  {label:"국가법령정보센터",url:"https://www.law.go.kr/"},
 ],
};

const lawSources:Record<string,string[]> = {
 t1:["행정기본법","행정절차법"],t2:["행정기본법"],t3:["행정소송법","행정심판법"],
 t4:["행정기본법","행정절차법"],t5:["행정기본법","행정소송법"],
 t6:["행정절차법"],t7:["행정심판법"],t8:["공익사업을 위한 토지 등의 취득 및 보상에 관한 법률"],
 t9:["행정기본법","행정대집행법"],t10:["행정기본법"],t11:["대한민국헌법","행정기본법"],
 t12:["행정기본법","대한민국헌법"],t13:["국가배상법","대한민국헌법"],t14:["질서위반행위규제법","질서위반행위규제법 시행령"],
 t15:["행정기본법"],t16:["공공기관의 정보공개에 관한 법률"],t17:["행정소송법","행정기본법"],
 t18:["행정기본법"],t19:["행정기본법","행정소송법"],t20:["행정기본법","국토의 계획 및 이용에 관한 법률"],
 t21:["행정기본법"],t22:["행정소송법","민법"],t23:["개인정보 보호법"],t24:["행정절차법"],
 t25:["행정조사기본법"],reinforce:["행정기본법","질서위반행위규제법"],control:["대한민국헌법","감사원법","행정소송법"],
};
const administrationSources:Record<string,string[]> = {
 t2:["국가공무원법","지방공무원법","공무원 성과평가 등에 관한 규정"],
 t3:["국가재정법","국가회계법","국가회계기준에 관한 규칙","대한민국헌법"],t5:["지방자치법","주민투표법","주민소환에 관한 법률","주민조례발안에 관한 법률"],
 t7:["공공기관의 운영에 관한 법률","공공기관의 운영에 관한 법률 시행령","지방공기업법","책임운영기관의 설치·운영에 관한 법률"],
 t10:["공직자윤리법","공직자의 이해충돌 방지법","부정청탁 및 금품등 수수의 금지에 관한 법률","부정청탁 및 금품등 수수의 금지에 관한 법률 시행령"],
 t11:["전자정부법","공공데이터의 제공 및 이용 활성화에 관한 법률"],
 t12:["지방재정법","지방교부세법","지방세기본법","지방교육재정교부금법"],reinforce:["국가재정법"],
};
export const lawCaseNotes:Record<string,{title:string;body:string;url:string}[]> = {
 t1:[{title:"요양기관 업무정지와 처분 대상",body:"요양급여비용을 부당하게 부담시킨 기관에 대한 업무정지는 시설의 업무를 대상으로 한다. 위반 기관이 폐업한 뒤 같은 의료인이 새로 개설한 별개 기관에 종전 위반을 이유로 업무정지를 명할 수 없다는 것이 판례의 입장이다.",url:"https://www.law.go.kr/LSW/precInfoP.do?precSeq=220875"}],
 t2:[{title:"과세처분의 취소와 새로운 처분",body:"유효한 직권취소로 소멸한 과세처분은 취소를 다시 취소하는 것으로 되살릴 수 없다. 법정 요건과 절차를 갖춰 별개의 새 처분을 하는 문제는 따로 판단한다. 불복절차에서 취소한 사안을 특별한 사유 없이 번복하는 경우 재처분의 제한도 검토해야 한다.",url:"https://www.law.go.kr/LSW/precInfoP.do?precSeq=176182"}],
 t3:[{title:"건축불허가와 소방기관의 의견",body:"건축허가청이 소방서의 부동의 의견을 근거로 건축허가를 거절한 경우 그 의견 자체를 별개의 처분으로 볼 수 없는 사안에서, 신청인은 최종 건축불허가처분을 다투면서 소방 의견의 근거도 함께 다툴 수 있다.",url:"https://www.law.go.kr/LSW/precInfoP.do?precSeq=83503"},
 {title:"위법성 판단 시점",body:"행정처분의 위법성은 처분 당시의 사실과 법령을 기준으로 판단한다. 그때 존재했던 사실을 증명하는 자료는 사실심 변론종결까지 제출할 수 있다.",url:"https://law.go.kr/LSW/precInfoP.do?evtNo=92누19033"}],
 t5:[{title:"과세전적부심사 기회의 박탈",body:"과세예고 후 납세자에게 보장된 사전심사 청구 기회를 실질적으로 없앤 과세처분은 중대하고 객관적으로 명백한 절차상 하자가 될 수 있다. 법원이 무효로 판단한 개별 사안과 단순한 절차의 흠을 구별해야 한다.",url:"https://www.law.go.kr/LSW/precInfoP.do?precSeq=188193"}],
 t10:[{title:"사도개설허가의 공사기간",body:"사도개설허가에 적힌 공사기간은 공사를 기한 내 완료하도록 의무를 부과한 부담으로 해석될 수 있다. 그 기간이 지났다고 허가 자체가 자동으로 소멸하는 것은 아니다.",url:"https://www.law.go.kr/LSW/precInfoP.do?evtNo=2004두7023"}],
 t12:[{title:"면세사업자등록증과 공적 견해",body:"사업자등록증 교부는 등록 사실을 확인하는 기능을 갖는다. 면세사업자등록증을 내주고 면세 신고를 수년간 받아들였다는 사정만으로 과세하지 않겠다는 공적 견해를 인정할 수 없다는 판례가 있다.",url:"https://www.law.go.kr/LSW/precInfoP.do?mode=0&precSeq=81858"}],
 t16:[{title:"법인의 계좌 정보와 정보공개",body:"업무추진비의 증빙자료에서 법인의 명칭·사업자등록번호와 해당 법인의 금융기관 계좌번호는 각각 공개 여부를 심사해야 한다. 법인의 이름과 결합된 계좌정보를 영업상 이익 침해 우려가 있는 비공개 정보로 판단한 사례가 있다.",url:"https://www.law.go.kr/LSW/precInfoP.do?precSeq=67424"}],
 t17:[{title:"입지선정위원회 구성의 하자",body:"주민대표 추천 전문가의 참여를 법령이 보장하는데도 이를 제외하고 위원회를 구성해 의결한 사안에서, 그 의결에 근거한 폐기물처리시설 입지결정의 위법성이 인정되었다. 구체적 사안의 하자는 무효사유로 판단되었다.",url:"https://www.law.go.kr/precInfoP.do?precSeq=85035"}],
};
export function unitStudySources(note:string,topicId:string):StudySource[]{
 const names=note==="admin-law"?lawSources[topicId]:note==="admin-pa"?administrationSources[topicId]:[];
 const specific=(names??[]).map(label=>({label,url:"https://www.law.go.kr/법령/"+encodeURIComponent(label.replace(/ /g,""))}));
 return [...specific,...(studySources[note]??[])];
}

export const studyChapters:Record<string,Record<string,StudyChapter>>={
 korean:{grammar:{
  sources:studySources.korean,
  html:`<h3>1. 음운과 발음</h3>
  <p>음운은 뜻을 구별하는 소리의 단위다. 국어의 자음은 조음 위치와 조음 방법, 모음은 혀의 위치·높이와 입술 모양에 따라 분류한다. 단모음으로 분류되는 ㅚ, ㅟ는 이중 모음으로 발음하는 것도 허용된다.</p>
  <table><thead><tr><th>조음 방법</th><th>자음</th><th>판별</th></tr></thead><tbody>
  <tr><td>파열음</td><td>ㄱ ㄲ ㅋ / ㄷ ㄸ ㅌ / ㅂ ㅃ ㅍ</td><td>막았다 터뜨리는 소리</td></tr>
  <tr><td>파찰음</td><td>ㅈ ㅉ ㅊ</td><td>막았다 좁은 틈으로 마찰하며 내는 소리</td></tr>
  <tr><td>마찰음</td><td>ㅅ ㅆ ㅎ</td><td>공기가 좁은 통로를 지나며 나는 소리</td></tr>
  <tr><td>비음 / 유음</td><td>ㄴ ㅁ ㅇ / ㄹ</td><td>코로 공기가 흐르거나 혀 옆으로 공기가 흐름</td></tr>
  </tbody></table>
  <p>조음 위치는 입술(ㅂ·ㅁ 계열), 잇몸(ㄷ·ㅅ·ㄴ·ㄹ 계열), 센입천장(ㅈ 계열), 여린입천장(ㄱ·ㅇ 계열), 목청(ㅎ)으로 구별한다. ㅗ, ㅜ, ㅚ, ㅟ는 원순 모음으로 분류한다.</p>
  <table><thead><tr><th>변동</th><th>판단법</th><th>예</th></tr></thead><tbody>
  <tr><td>교체</td><td>다른 음운으로 바뀜</td><td>꽃[꼳] 끝소리, 국물[궁물] 비음화, 신라[실라] 유음화, 국밥[국빱] 된소리되기, 굳이[구지] 구개음화</td></tr>
  <tr><td>탈락</td><td>음운 수 감소</td><td>값[갑] 자음군 단순화, 낳은[나은] ㅎ 탈락, 갈다→가니 ㄹ 탈락</td></tr>
  <tr><td>첨가</td><td>음운 수 증가</td><td>솜이불[솜니불] ㄴ 첨가</td></tr>
  <tr><td>축약</td><td>두 음운이 하나가 됨</td><td>좋다[조타], 놓고[노코] 거센소리되기</td></tr>
  </tbody></table>
  <div class="tldr-box"><strong>복합 변동은 순서대로 분석</strong><p>부엌일[부엉닐]은 받침 교체와 ㄴ 첨가 및 비음화를 함께 고려한다. 깎는[깡는]은 받침과 비음화에서 교체가 일어난다. 깎아[까까]는 받침이 뒤 음절 초성으로 이어지는 연음이다.</p></div>
  <h3>2. 형태소와 단어 구성</h3>
  <p>형태소는 뜻 또는 문법 기능을 가진 최소 단위다. 자립/의존은 홀로 쓰일 수 있는지, 실질/형식은 어휘 의미를 지니는지에 따라 분류한다. '먹었다'의 먹-은 실질이지만 의존 형태소이고, -었-, -다는 형식 의존 형태소다.</p>
  <table><tbody><tr><th>어근</th><td>단어의 중심 의미를 이루는 요소</td><td>풋사과의 사과</td></tr><tr><th>접사</th><td>어근 앞·뒤에 붙어 새 단어를 만듦</td><td>풋-, 지우개의 -개</td></tr><tr><th>어간·어미</th><td>용언을 활용할 때 기본 부분과 변하는 부분</td><td>먹- / -었-, -다</td></tr></tbody></table>
  <p>단어의 바로 아래 구성 요소를 둘로 나누어 판단한다. 두 어근이 결합하면 합성어(눈물, 고추장), 어근과 접사가 결합하면 파생어(풋사과, 지우개, 새파랗다)다.</p>
  <h3>3. 9품사와 문장 성분</h3>
  <table><thead><tr><th>품사 분류</th><th>항목</th><th>구별하는 기준</th></tr></thead><tbody><tr><td>체언</td><td>명사·대명사·수사</td><td>대상을 가리키거나 수량을 나타냄</td></tr><tr><td>용언</td><td>동사·형용사</td><td>동작 또는 상태, 활용함</td></tr><tr><td>수식언</td><td>관형사·부사</td><td>체언 또는 주로 용언·문장을 꾸밈</td></tr><tr><td>관계언</td><td>조사</td><td>문법 관계, 보조 의미, 연결</td></tr><tr><td>독립언</td><td>감탄사</td><td>독립적으로 감정·응답·호명</td></tr></tbody></table>
  <p>'새 책'의 새는 관형사이고 '낡은 책'의 낡은은 형용사 낡다의 활용형이다. '두 사람'의 두는 수 관형사, '둘이 왔다'의 둘은 수사다. 품사는 단어의 성격, 문장 성분은 문장 속 역할이다. 명사도 조사와 결합하면 주어, 목적어, 부사어 등 여러 성분이 될 수 있다.</p>
  <p>주성분은 주어·서술어·목적어·보어, 부속 성분은 관형어·부사어, 독립 성분은 독립어다. '의사가 되었다'의 의사는 보어, '의사를 만났다'의 의사는 목적어다. 서술어가 요구하는 필수 성분의 개수로 자릿수를 판단한다.</p>
  <h3>4. 조사와 어미의 의미</h3>
  <table><tbody><tr><th>격 조사</th><td>이/가, 을/를, 의, 에, 에서, 에게 등 문장 성분의 관계</td></tr><tr><th>보조사</th><td>은/는(대조·주제 등 문맥별 기능), 만(한정), 도(추가), 조차(추가와 극단), 대로(구별)</td></tr><tr><th>접속 조사</th><td>와/과, 하고, (이)랑으로 단어들을 나란히 연결</td></tr></tbody></table>
  <p>자격·신분은 '로서'(대표로서), 수단·재료·기준은 '로써'(말로써)로 표현한다. 직접 인용에서는 '라고', 간접 인용에서는 종결 형식에 따라 '다고·냐고·자고·라고'를 사용한다. '-면서'는 동시 진행을 표현할 수 있다.</p>
  <h3>5. 활용과 불규칙</h3>
  <p>활용의 규칙성을 판단할 때 기본형에 어미를 결합하고 어간과 어미가 통상적인 규칙을 따르는지 확인한다.</p>
  <table><thead><tr><th>유형</th><th>예</th><th>변화</th></tr></thead><tbody>
  <tr><td>ㄷ</td><td>걷다→걸어 / 굳다→굳어</td><td>일부 어간의 ㄷ→ㄹ</td></tr>
  <tr><td>ㅂ</td><td>돕다→도와, 춥다→추워</td><td>일부 어간의 ㅂ이 우/오로 변함</td></tr>
  <tr><td>ㅅ</td><td>짓다→지어 / 웃다→웃어</td><td>일부 어간의 ㅅ 탈락</td></tr>
  <tr><td>르</td><td>이르다(알리다)→일러, 모르다→몰라</td><td>르의 ㅡ 탈락과 앞 음절 ㄹ 첨가</td></tr>
  <tr><td>러</td><td>푸르다→푸르러</td><td>어미 형태 변화</td></tr>
  <tr><td>ㅎ</td><td>파랗다→파래</td><td>일부 형용사에서 어간·어미 변화</td></tr>
  <tr><td>여</td><td>하다→하여</td><td>어미 -아/-어가 -여로 변함</td></tr>
  </tbody></table>
  <p>갈다→가니의 ㄹ 탈락은 일반적인 활용 규칙으로 설명한다. '불은 국수'의 기본형은 붇다이고, 불다의 활용형은 분, 불어 등이다. '들러'의 기본형은 들르다다.</p>
  <h3>6. 홑문장과 겹문장</h3>
  <table><thead><tr><th>구성</th><th>특징</th><th>예</th></tr></thead><tbody>
  <tr><td>대등하게 이어진 문장</td><td>절이 나란히 연결</td><td>바람이 불고 비가 온다</td></tr>
  <tr><td>종속적으로 이어진 문장</td><td>앞 절이 뒤 절에 조건·이유 등을 더함</td><td>비가 오면 우산을 쓴다</td></tr>
  <tr><td>명사절</td><td>문장 성분으로 쓰임</td><td>합격하기를 바란다</td></tr>
  <tr><td>관형절</td><td>체언을 꾸밈</td><td>친구가 읽은 책</td></tr>
  <tr><td>부사절</td><td>부사어 역할</td><td>그는 말도 없이 떠났다 (말도 없이가 서술어를 꾸밈)</td></tr>
  <tr><td>서술절</td><td>전체 문장의 서술어 구실</td><td>그 학교는 교정이 넓다</td></tr>
  <tr><td>인용절</td><td>말이나 생각을 인용</td><td>내일 가자고 말했다</td></tr>
  </tbody></table>
  <p>인용절의 세부 분류는 학교 문법의 체계와 예문에 따른다. 관형절은 문장 전체의 주성분이 아니라 체언을 꾸미는 부속성분이다.</p>
  <h3>7. 문법 요소와 올바른 문장</h3>
  <ul><li><strong>높임</strong> 주체 높임은 -시-, 객체 높임은 드리다·모시다·여쭈다, 상대 높임은 종결 어미로 구분한다.</li><li><strong>시간</strong> -었-은 과거·완료 등을, -겠-은 미래·추측·의지 등을 나타낼 수 있으므로 문맥을 확인한다.</li><li><strong>피동과 사동</strong> 피동은 동작을 당하는 것, 사동은 동작하도록 하는 것이다. 문이 열리다·동생에게 책을 읽히다를 비교한다. '열려지다'처럼 피동 요소가 중복된 경우 '열리다'로 다듬는다.</li><li><strong>보조 용언</strong> '먹어 버리다'의 버리다(완료), '부쳐 주다'의 주다(수혜) 등은 앞 용언에 의미를 더한다. 실제 물건을 버리거나 주는 본용언과 구별한다.</li><li><strong>문장 호응</strong> '내 생각은 … 결정했다'처럼 주어와 서술어가 맞지 않으면 '나는 … 결정했다' 또는 '내 생각은 … 좋다는 것이다'로 고친다. 나열되는 성분의 문법 구조도 맞춘다.</li></ul>`
 }},
 "admin-law":{t3:{
  sources:[
   {label:"행정소송법 본문",url:"https://www.law.go.kr/법령/행정소송법"},
   {label:"제20조 제소기간",url:"https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033135725"},
   {label:"제23조 집행정지",url:"https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1030460647"},
   {label:"제29~31조 취소판결",url:"https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033135785"},
   {label:"국가법령정보센터 판례 검색",url:"https://www.law.go.kr/precSc.do"},
  ],
  html:`<h3>1. 소송의 유형을 먼저 결정한다</h3><p>행정소송은 행정청의 공권력 행사나 불행사, 공법상 법률관계로 발생한 분쟁을 재판으로 해결하는 절차다. 행정소송법 제3·4조의 분류에서 시험의 중심은 항고소송이다.</p><table><thead><tr><th>유형</th><th>쟁점</th><th>예시</th></tr></thead><tbody><tr><td>항고소송</td><td>처분·재결의 위법, 무효·부작위</td><td>영업정지처분 취소</td></tr><tr><td>당사자소송</td><td>공법상 법률관계의 권리·의무</td><td>공법상 지급의무 분쟁</td></tr><tr><td>민중소송</td><td>직접 자신의 법률상 이익과 관계없이 법률이 특별히 허용하는 경우</td><td>선거소송 등</td></tr><tr><td>기관소송</td><td>공공기관 사이의 권한 행사 또는 존부 분쟁</td><td>법률로 정한 기관 간 소송</td></tr></tbody></table>
  <h3>2. 항고소송 세 종류의 비교</h3><table><thead><tr><th>구분</th><th>취소소송</th><th>무효등확인소송</th><th>부작위위법확인소송</th></tr></thead><tbody>
  <tr><th>대상</th><td>위법한 처분·재결</td><td>처분·재결의 효력 또는 존재</td><td>행정청이 응답해야 할 법적 의무를 이행하지 않은 상태</td></tr>
  <tr><th>목적</th><td>취소·변경</td><td>효력이나 존재 여부 확인</td><td>부작위의 위법 확인</td></tr>
  <tr><th>원고</th><td>취소를 구할 법률상 이익이 있는 사람</td><td>효력 또는 존재 여부 확인의 법률상 이익이 있는 사람</td><td>처분 신청을 하고 위법 확인의 법률상 이익이 있는 사람</td></tr>
  <tr><th>제소기간</th><td>제20조 적용</td><td>제20조 준용되지 않음</td><td>제38조 제2항에서 제20조 준용</td></tr>
  <tr><th>사정판결</th><td>가능</td><td>준용되지 않음</td><td>준용되지 않음</td></tr>
  </tbody></table><div class="trap-box"><strong>판단 주의</strong><p>무효등확인소송에 취소소송의 일반 제소기간을 적용하지 않는다. 부작위위법확인소송은 제20조가 준용되지만 부작위 계속 중에는 기간의 기산에 관한 판례 법리를 함께 고려한다.</p></div>
  <h3>3. 소송 요건을 순서대로 확인</h3><ol><li><strong>대상적격:</strong> 행정청의 행위가 개별 사안에서 공법상 권리·의무에 직접 영향을 주는 처분인지 본다. 내부의 지시와 단순한 사실 통보는 처분과 구별한다. 거부의 경우 신청에 대한 응답에 해당하는지와 신청권 여부를 살핀다.</li><li><strong>원고적격과 소의 이익:</strong> 취소나 확인을 구할 법률상 이익을 판단한다. 처분의 효력이 끝났더라도 취소를 통해 회복할 법률상 이익이 남아 있을 수 있다.</li><li><strong>피고적격:</strong> 원칙적으로 처분 등을 한 행정청이 피고다. 당사자소송에서는 국가·공공단체 등 권리주체가 피고다.</li><li><strong>행정심판 전치:</strong> 취소소송은 원칙적으로 행정심판을 먼저 거칠 필요가 없고, 다른 법률이 전치를 요구하는 경우를 별도로 검토한다.</li></ol>
  <h3>4. 제소기간 계산 (제20조)</h3><table><tbody><tr><th>주관적 기간</th><td>처분 등을 알게 된 때부터 90일, 법정 불변기간</td></tr><tr><th>객관적 기간</th><td>처분 등이 있은 때부터 1년, 정당한 사유 예외</td></tr><tr><th>행정심판을 청구한 경우</th><td>법에서 정한 경우 재결서 정본을 받은 때부터 90일, 재결일부터 1년</td></tr></tbody></table><p>기간 계산 문제에서는 행정심판 청구 여부, 처분을 안 날, 처분일, 재결일, 재결서 송달일을 각각 표시하고 해당 기산점을 선택한다.</p>
  <h3>5. 집행정지와 소의 변경</h3><p>취소소송의 제기는 처분의 효력이나 집행에 자동으로 영향을 주지 않는다. 잠정적인 보호가 필요하면 §23에 따라 집행정지를 검토한다. 회복 곤란 손해를 예방할 긴급성이 요구되고 공공복리에 중대한 영향이 우려되면 허용할 수 없다. 집행이나 절차를 멈추는 것만으로 목적을 달성할 수 있다면 처분의 효력 자체를 정지할 필요가 없다.</p><p>소송 계속 중 처분과 관련된 청구가 바뀌면 소의 변경, 관련청구의 이송·병합, 소송참가 제도를 구분한다. 행정소송에는 직권심리의 요소가 인정되나 당사자의 주장·증명 역할도 중요하다.</p>
  <h3>6. 판결과 효력</h3><table><thead><tr><th>분류</th><th>판단</th></tr></thead><tbody><tr><td>각하</td><td>소송 요건을 충족하지 못함</td></tr><tr><td>기각</td><td>본안 판단에서 청구를 받아들이지 않음</td></tr><tr><td>인용</td><td>청구의 이유를 인정</td></tr><tr><td>사정판결</td><td>위법한 처분이라도 취소가 공공복리에 현저히 어긋나면 청구를 기각할 수 있으며 주문에서 위법성을 명시</td></tr></tbody></table>
  <table><tbody><tr><th>형성력</th><td>취소판결 확정에 의해 처분의 법적 상태가 변함</td></tr><tr><th>제3자효</th><td>제29조에서 취소 확정판결의 효력이 제3자에게도 미치도록 규정</td></tr><tr><th>기속력</th><td>제30조에서 처분청과 관계 행정청이 판결의 취지에 따라야 함을 규정</td></tr><tr><th>기판력</th><td>확정된 판단을 후속 소송에서 모순되게 다투는 것을 제한하는 효력</td></tr></tbody></table>
  <p>거부처분이 취소되면 행정청은 판결의 취지에 따라 종전 신청에 관해 다시 처분한다. 신청에 따른 처분이 절차상 위법으로 취소된 경우에도 같은 재처분 규정이 적용된다. 정해진 재처분 의무를 이행하지 않을 때는 제34조의 간접강제를 검토한다. 법원이 행정청을 대신해 허가를 해주는 제도와 구별한다.</p>
  <p>제3자가 자신의 책임 없이 소송에 참가하지 못해 판결 결과에 영향을 줄 주장·증거를 제출할 기회를 놓쳤다면 제31조의 재심 요건과 기간을 따로 확인한다.</p>`
 }},
 english:{grammar:{
  sources:studySources.english,
  html:`<h3>1. 문장의 골격부터 찾는다</h3><p>주어와 서술 동사를 먼저 찾고 수식어를 괄호로 묶는다. 목적어는 동사의 대상을, 보어는 주어나 목적어의 상태를 설명한다. 'The report seems clear'의 clear는 주격 보어, 'We found the report useful'의 useful은 목적격 보어다.</p><table><thead><tr><th>형식</th><th>구조</th><th>예문</th></tr></thead><tbody><tr><td>1</td><td>S+V</td><td>The meeting ended.</td></tr><tr><td>2</td><td>S+V+C</td><td>The room is quiet.</td></tr><tr><td>3</td><td>S+V+O</td><td>She submitted the form.</td></tr><tr><td>4</td><td>S+V+IO+DO</td><td>He sent me a file.</td></tr><tr><td>5</td><td>S+V+O+C</td><td>They kept the door open.</td></tr></tbody></table>
  <h3>2. 수 일치와 시제</h3><ul><li>전치사구 안의 명사보다 실제 주어를 찾는다. Each of the forms <strong>is</strong> complete. The forms <strong>are</strong> complete.</li><li>과거의 확정 시점을 말할 때 과거시제, 과거부터 현재까지 이어진 경험·상태·완료의 현재 관련성을 표현할 때 현재완료를 사용한다.</li><li>두 과거 사건의 선후 관계를 분명히 할 때 과거완료를 사용한다. By the time we arrived, the meeting had ended.</li><li>시간·조건 부사절에서는 미래의 일을 현재형으로 나타낼 수 있다. If the server fails, call the help desk.</li></ul>
  <h3>3. 능동태·수동태</h3><p>동작을 행하는 주어이면 능동, 동작의 대상이 주어로 이동하면 be+과거분사의 수동 구조를 고려한다. 조동사가 있으면 may be reviewed처럼 조동사 뒤의 be와 과거분사 형태를 유지한다.</p>
  <h3>4. 준동사와 분사</h3><table><tbody><tr><th>to부정사</th><td>목적·계획·의도: They decided to reschedule.</td></tr><tr><th>동명사</th><td>동작 자체를 명사처럼: He avoided sharing the password.</td></tr><tr><th>현재분사</th><td>일반적으로 능동 관계: The employees waiting outside.</td></tr><tr><th>과거분사</th><td>수동·완료 관계: The documents submitted yesterday.</td></tr></tbody></table><p>감각·사역동사의 목적격보어 형태와 수동태 전환을 함께 학습한다. make someone do → someone is made to do. stop doing은 진행하던 행동의 중단, stop to do는 다른 일을 하려고 멈춤을 뜻한다.</p>
  <h3>5. 관계절과 접속사</h3><p>관계대명사는 절 내부에서 주어 또는 목적어의 역할을 한다. 관계부사는 장소·시간·이유를 나타내는 부사 역할을 한다. The building which was damaged와 The building where we met을 대비한다. what은 선행사를 포함하므로 별도의 선행사 바로 뒤에서 사용하지 않는다.</p><p>because는 절, because of는 명사구를 뒤에 둔다. although는 절, despite는 명사구를 뒤에 둔다. 빈칸의 앞뒤가 완전한 절인지 확인한다.</p>
  <h3>6. 비교·가정·병렬 구조</h3><ul><li>비교 대상의 범위를 일치시킨다. Seoul is larger than Busan처럼 두 도시를 비교한다.</li><li>현재의 반대 사실은 If+과거, would+동사원형, 과거의 반대 사실은 If+had p.p., would have p.p. 형태를 대표적으로 사용한다.</li><li>both A and B, either A or B처럼 병렬 연결에서는 A와 B의 문법 구조를 맞춘다. 접속사 양쪽의 품사와 시제, 의미를 비교한다.</li></ul>
  <h3>7. 실무 문장에 적용하는 점검 순서</h3><p>안내문이나 업무 메일을 읽을 때 먼저 누가 무엇을 언제 해야 하는지 표시한다. 그 뒤 조동사 must·may·should의 의무 수준, 시간·조건절, 부정·예외 표현의 범위를 확인한다. 단어 뜻은 문맥에서 필요한 의미로 결정한다.</p>`
 }},
 "admin-pa":{t1:{
  sources:studySources["admin-pa"],
  html:`<h3>1. 정책과 정책과정</h3><p>공공정책은 정부가 공공문제를 해결하고 공공목표를 달성하기 위해 선택하는 행동 방향이다. 실제 정책 과정은 의제 설정, 대안의 분석·결정, 집행, 평가와 환류가 서로 영향을 주는 구조다.</p><table><tbody><tr><th>의제 설정</th><td>사회문제가 정부의 공식 검토 대상에 들어가는 과정</td></tr><tr><th>정책 분석·결정</th><td>문제를 정의하고 가능한 대안의 비용·편익·실현 가능성을 비교해 선정</td></tr><tr><th>집행</th><td>결정을 예산·조직·인력·현장 행동으로 전환</td></tr><tr><th>평가·환류</th><td>성과와 부작용을 평가하고 정책 지속, 수정, 종결 판단에 반영</td></tr></tbody></table>
  <h3>2. 정책 유형</h3><table><thead><tr><th>유형</th><th>특징</th><th>예</th></tr></thead><tbody><tr><td>분배</td><td>특정 대상에게 편익 배분</td><td>공공시설 지원</td></tr><tr><td>규제</td><td>행동 조건·기준 설정</td><td>환경 배출기준, 면허</td></tr><tr><td>재분배</td><td>집단 간 자원·기회의 이전</td><td>누진조세와 사회보장</td></tr><tr><td>구성</td><td>정부 조직과 운영 규칙 형성</td><td>조직 재편</td></tr></tbody></table><p>추출정책은 조세·병역처럼 사회로부터 자원을 확보하는 기능을 설명할 때 사용한다. 정책 유형 분류는 학자마다 기준이 다르므로 문제의 학자를 확인한다.</p>
  <h3>3. 의제설정과 참여자</h3><table><tbody><tr><th>외부주도형</th><td>외부 집단의 요구가 정부 의제로 확대</td></tr><tr><th>동원형</th><td>정부가 의제를 만들고 대중 지지를 동원</td></tr><tr><th>내부접근형</th><td>정책 엘리트 내부에서 의제가 형성되고 대중 관심 확대가 제한됨</td></tr></tbody></table><p>무의사결정은 권력관계 등으로 특정 쟁점이 의제로 올라오는 것 자체를 막는 현상이다. 다원주의는 여러 이익집단의 경쟁을, 엘리트론은 소수의 지배력을 강조한다. 철의 삼각은 안정적이고 폐쇄적인 협력관계, 이슈 네트워크는 참여자가 역동적으로 바뀌는 개방적 협력관계에 무게를 둔다.</p>
  <h3>4. 정책 결정모형 비교</h3><table><thead><tr><th>모형</th><th>전제와 결정 방식</th><th>시험 단서</th></tr></thead><tbody><tr><td>합리</td><td>목표·대안을 충분히 검토하여 최적안 선택</td><td>완전한 합리성, 극대화</td></tr><tr><td>만족</td><td>인지·정보·시간의 제한 속에서 기준을 충족하는 대안 선택</td><td>제한된 합리성, Simon</td></tr><tr><td>점증</td><td>기존 정책에서 작은 조정을 진행</td><td>협상, Lindblom</td></tr><tr><td>혼합주사</td><td>큰 방향을 탐색하고 세부 분야에서 점진적 결정을 결합</td><td>Etzioni</td></tr><tr><td>최적</td><td>합리 분석에 초합리적 요소를 보완</td><td>Dror</td></tr><tr><td>쓰레기통</td><td>문제·해결책·참여자·선택기회가 상황에 따라 결합</td><td>조직화된 무정부 상태</td></tr></tbody></table>
  <h3>5. 분석과 평가</h3><p>비용편익분석은 대안의 비용·편익을 화폐가치 등으로 비교하고, 순현재가치·편익비용비율 같은 기준으로 판단한다. 비용효과분석은 동일 목표를 달성하는 데 필요한 비용 또는 비용당 효과를 비교한다.</p><table><tbody><tr><th>내적 타당성</th><td>관찰 결과가 정말 정책 때문에 발생했는지, 다른 원인이 배제되는지</td></tr><tr><th>외적 타당성</th><td>연구 결과를 다른 집단·상황·시점에 일반화할 수 있는지</td></tr><tr><th>신뢰도</th><td>동일 대상의 반복 측정이 일관되는지</td></tr><tr><th>측정 타당성</th><td>의도한 개념을 충실하게 측정하는지</td></tr></tbody></table>
  <p>사전·사후 비교만으로 인과성을 단정하지 않는다. 비교집단, 외생적 사건, 성숙 효과, 검사 효과, 선택 편향 등을 고려한다. 제1종 오류는 참인 귀무가설을 기각하는 오류, 제2종 오류는 거짓인 귀무가설을 기각하지 못하는 오류다.</p>
  <h3>6. 집행과 정책변동</h3><p>하향식 접근은 명확한 목표와 집행기관의 통제를 중시하며, 상향식 접근은 일선 집행자의 재량과 지역 네트워크를 중시한다. 두 접근의 설명 범위를 비교한다. 정책변동의 분석에서는 기존 정책의 목표·수단·참여자·자원 변화와 외부 환경을 함께 확인한다.</p>`
 }}
};
