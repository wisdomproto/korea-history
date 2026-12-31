import { diatStem, diatIllustration } from "./diat-study";
// Each position identifies a distinct, subject-specific panel in the generated
// educational illustration sheets. Captions describe the scene, not test facts.
type Illustration = { sheet: string; panel: number; alt: string };
const picture = (sheet: string, panel: number, alt: string): Illustration => ({ sheet, panel, alt });

const subjectPictures: [RegExp, Illustration][] = [
  [/공직선거법/, picture("law", 1, "투표소와 투표함")],
  [/헌법/, picture("law", 2, "헌법과 국가기관의 법적 구조")],
  [/행정법/, picture("law", 3, "행정기관에서 처분 서류를 검토하는 장면")],
  [/형사소송법|형법/, picture("law", 4, "법원의 형사재판 장면")],
  [/경찰학|(?:^|-)수사(?:-|$)/, picture("law", 5, "증거와 수사 기록을 확인하는 장면")],
  [/교정학/, picture("law", 6, "교정시설과 교정공무원")],
  [/국제법/, picture("law", 7, "국제 협약을 논의하는 외교 대표")],
  [/노동법/, picture("law", 8, "근로자와 사용자 사이의 계약 및 협의")],
  [/관세법/, picture("law", 9, "수출입 화물 검사와 통관 서류")],
  [/행정학/, picture("administration", 1, "공공정책을 논의하는 회의")],
  [/지방세법|세법/, picture("administration", 6, "지방세 관련 부동산과 세무 서류")],
  [/회계/, picture("administration", 4, "장부와 복식부기용 계산기")],
  [/경제학|(?:^|-)사회(?:구|유공자)?(?:-|$)/, picture("administration", 5, "시장 거래와 경제 활동")],
  [/사회복지/, picture("administration", 7, "가족과 상담하는 사회복지사")],
  [/교육학/, picture("administration", 8, "교사와 학습자의 수업 활동")],
  [/직업상담/, picture("administration", 9, "진로와 취업 상담")],
  [/수학/, picture("science", 1, "좌표평면과 수학 그래프")],
  [/통계학|자료해석/, picture("humanities", 9, "통계표와 막대그래프의 비교")],
  [/과학|물리/, picture("science", 3, "진자와 용수철을 이용하는 물리 실험")],
  [/화학공학/, picture("science", 6, "반응기, 분리 장치와 연결 배관")],
  [/공업화학|화학/, picture("science", 4, "화학 실험용 유리 기구와 분자 모형")],
  [/생물/, picture("science", 5, "현미경으로 관찰하는 동물 세포와 식물 세포")],
  [/전기기기/, picture("science", 8, "회전자와 고정자를 포함한 전기 모터")],
  [/전기이론/, picture("science", 7, "전지와 저항을 연결한 회로 실험")],
  [/전자공학/, picture("science", 9, "회로기판과 전자 부품")],
  [/무선공학|통신이론/, picture("engineering", 6, "안테나와 무선 신호 전파")],
  [/네트워크보안|정보보호|정보시스템보안/, picture("computer", 5, "컴퓨터 데이터 보호와 잠금 장치")],
  [/컴퓨터.*일반/, picture("computer", 1, "CPU, 메모리와 저장장치가 있는 컴퓨터 내부")],
  [/건축계획/, picture("engineering", 1, "건축 평면도와 건축물 모형")],
  [/응용역학/, picture("engineering", 2, "하중을 받은 보와 지점 지지 구조")],
  [/건축구조|토목설계/, picture("engineering", 3, "구조물의 트러스와 철근")],
  [/기계설계|기계일반/, picture("engineering", 4, "기어, 축과 베어링")],
  [/자동차구조/, picture("engineering", 5, "자동차 엔진과 동력 전달 장치")],
  [/환경공학/, picture("engineering", 8, "수처리 시설과 정화 과정")],
  [/조경/, picture("engineering", 9, "공원 설계와 식재 계획")],
  [/임업경영/, picture("agriculture", 1, "산림 자원 조사와 나무의 지름 측정")],
  [/조림/, picture("agriculture", 2, "묘목 육성과 단계별 조림")],
  [/식용작물/, picture("agriculture", 3, "벼와 곡물의 생육")],
  [/재배학/, picture("agriculture", 4, "토양 단면과 작물의 뿌리")],
  [/지적전산|지적측량/, picture("agriculture", 5, "필지 경계와 토지 측량")],
  [/지적법규/, picture("agriculture", 6, "지적도와 토지 행정 서류")],
  [/자료조직/, picture("humanities", 5, "도서관의 서가와 도서 분류")],
  [/정보봉사/, picture("humanities", 6, "도서관 이용자의 정보 검색")],
  [/간호관리/, picture("health", 1, "간호 인력의 병동 관리")],
  [/지역사회간호/, picture("health", 2, "가정 방문 건강 관리")],
  [/공중보건|보건행정/, picture("health", 3, "지역사회 위생과 공중보건 활동")],
  [/의료관계법규/, picture("health", 4, "의료기관의 기록과 행정 절차")],
  [/응급처치/, picture("health", 5, "교육용 마네킹을 활용한 심폐소생술 훈련")],
  [/소방관계법규/, picture("health", 6, "소방 시설과 소방대 활동")],
  [/소방학/, picture("health", 7, "연소의 기본 요소인 열, 연료와 공기")],
  [/안전관리/, picture("health", 8, "산업 현장 기계 보호 장치와 안전 점검")],
  [/재난관리/, picture("health", 9, "재난 대응과 대피 조정")],
  [/선박일반/, picture("agriculture", 8, "선박의 선체와 내부 구획")],
  [/항해/, picture("agriculture", 7, "항해용 나침반과 해도")],
  [/우편/, picture("humanities", 7, "우체국의 우편물 분류와 발송")],
  [/금융상식/, picture("humanities", 8, "은행 예금과 금융 상품")],
  [/국어/, picture("humanities", 1, "국어의 문장 구성과 독해 학습")],
  [/영어/, picture("humanities", 2, "영어 문장과 의사소통 학습")],
  [/한국사/, picture("humanities", 4, "한국사의 유물과 역사 기록을 살펴보는 장면")],
  [/언어논리|상황판단/, picture("humanities", 3, "문서와 조건의 논리적 관계 분석")],
];

export function chapterIllustration(stem: string, unitTitle: string, certSubject?: string): Illustration | undefined {
  if (diatStem.test(stem)) return diatIllustration(unitTitle);
  if (/^전산(?:회계|세무)-[12]급$/.test(stem)) {
    if (certSubject === "원가회계") return /종합|개별|환산/.test(unitTitle) ? picture("accounting",6,"개별·종합원가 계산") : picture("accounting",5,"제조원가 구성");
    if (certSubject === "세무회계") return /법인세|세무조정|손금/.test(unitTitle) ? picture("accounting",9,"법인세 세무조정") : /소득세|원천징수|연말정산/.test(unitTitle) ? picture("accounting",8,"소득세와 원천징수") : picture("accounting",7,"부가가치세 매출·매입 구조");
    if (/재고|매출원가/.test(unitTitle)) return picture("accounting",2,"재고와 매출원가 계산");
    if (/유형자산|감가상각/.test(unitTitle)) return picture("accounting",3,"유형자산 감가상각");
    if (/결산|선급|미지급|발생주의/.test(unitTitle)) return picture("accounting",4,"결산 수정 분개");
    return picture("accounting",1,"회계 거래와 재무제표의 연결");
  }
  if (/^제[과빵]기능사$/.test(stem)) {
    if (/페이스트리|파이|층/.test(unitTitle)) return picture("baking",6,"접기와 유지층을 이용한 페이스트리 구조");
    if (/발효|팽창/.test(unitTitle)) return picture("baking",7,"반죽의 발효와 팽창");
    if (/전분|노화/.test(unitTitle)) return picture("baking",8,"전분의 호화와 노화 과정");
    if (/유지|산패/.test(unitTitle)) return picture("baking",9,"유지의 가열과 산패");
    if (certSubject === "과자류 제조") return picture("baking",1,"과자 반죽 제조 공정");
    if (certSubject === "빵류 제조") return picture("baking",2,"제빵 제조 공정");
    if (certSubject === "재료과학") return picture("baking",3,"제과제빵 재료와 물성");
    if (certSubject === "영양") return picture("baking",4,"영양소 분류");
    return picture("baking",5,"식품 위생 관리");
  }
  if (stem === "한식조리기능사") {
    const title = `${certSubject ?? ""} ${unitTitle}`;
    if (/식중독|자연독/.test(unitTitle)) return picture("korean-cooking", 1, "날달걀과 닭고기의 미생물 오염 경로");
    if (/위생 관리|법규|감염병/.test(unitTitle)) return picture("korean-cooking", 2, "손 씻기와 날것·익힌 식재료의 분리");
    if (/환경|작업 보건|공중보건/.test(unitTitle)) return picture("korean-cooking", 9, "환기·검수·세척 공간을 갖춘 조리시설");
    if (/구성|영양/.test(unitTitle)) return picture("korean-cooking", 5, "쌀·달걀·기름의 주요 영양소");
    if (/물리|화학 변화/.test(unitTitle)) return picture("korean-cooking", 4, "가열에 따른 전분 입자의 팽윤과 호화");
    if (/원리|한식/.test(unitTitle)) return picture("korean-cooking", 7, "습열 조리와 건열 조리");
    if (/급식|시설|구매|원가/.test(unitTitle)) return picture("korean-cooking", 9, "식재료 검수부터 세척까지의 작업 공간");
    if (/식재료|보관|식품위생/.test(title)) return picture("korean-cooking", 3, "식품 중심온도 확인과 냉장 보관");
    return picture("korean-cooking", 8, "밥과 국, 여러 반찬을 갖춘 전통 상차림 예시");
  }
  if (/^정보보안(?:산업)?기사$/.test(stem)) {
    const subject = certSubject ?? "";
    if (/클라우드|가상화|컨테이너/.test(unitTitle)) return picture("security-engineer", 7, "클라우드와 컨테이너의 보안 환경");
    if (/포렌식|증거/.test(unitTitle)) return picture("security-engineer", 9, "디지털 증거와 저장장치 분석");
    if (/사고 대응|관제|로그|탐지/.test(unitTitle)) return picture("security-engineer", 8, "보안 관제와 이벤트 분석");
    if (/인증·접근통제|접근제어/.test(unitTitle)) return picture("security-engineer", 5, "계정 확인과 다요소 인증");
    if (/네트워크 보안/.test(subject)) return picture("security-engineer", 2, "라우터, 스위치, 방화벽과 네트워크 단말");
    if (/애플리케이션 보안/.test(subject)) return picture("security-engineer", 3, "웹 애플리케이션과 데이터베이스 보호");
    if (/정보보안 일반/.test(subject)) return picture("security-engineer", 4, "암호화된 데이터와 암호 키");
    if (/관리 및 법규/.test(subject)) return picture("security-engineer", 6, "위험관리, 개인정보 보호와 보안 감사");
    return picture("security-engineer", 1, "서버, 계정 및 시스템 보호");
  }
  if (/^정보처리(?:산업)?기사(?:구)?$|^정보처리기능사(?:-실기베타)?$/.test(stem)) {
    const sheet = "information-engineer";
    const subject = certSubject ?? "";
    if (/패키지 활용/.test(subject)) {
      if (/스프레드시트/.test(unitTitle)) return picture("computer", 1, "컴퓨터와 스프레드시트 학습 환경");
      return picture(sheet, 5, "데이터베이스와 테이블");
    }
    if (/신기술|전산 영어/.test(subject)) {
      if (/보안/.test(unitTitle)) return picture(sheet, 9, "정보보호와 방화벽");
      if (/네트워크|인터넷/.test(unitTitle)) return picture(sheet, 8, "네트워크와 서버");
      if (/기억장치|저장 기술/.test(unitTitle)) return picture("computer", 1, "CPU와 기억장치");
      return picture(sheet, 7, "컴퓨터와 프로그램");
    }
    if (/데이터베이스/.test(subject)) return /트랜잭션|회복/.test(unitTitle) ? picture(sheet, 6, "트랜잭션과 데이터베이스 잠금") : picture(sheet, 5, "관계형 데이터베이스와 연결된 테이블");
    if (/전자계산기 구조|전자계산기 일반/.test(subject)) return picture("computer", 1, "CPU, 메모리와 저장장치");
    if (/운영체제/.test(subject)) return picture(sheet, 7, "운영체제와 프로그램 실행");
    if (/데이터 통신|정보통신개론|정보통신 일반/.test(subject)) return picture(sheet, 8, "라우터와 네트워크 연결");
    if (/프로그래밍/.test(subject)) return /네트워크/.test(unitTitle) ? picture(sheet, 8, "라우터와 네트워크 연결") : picture(sheet, 7, "프로그래밍 코드와 변수");
    if (/정보시스템/.test(subject)) return /보안|공격|암호/.test(unitTitle) ? picture(sheet, 9, "정보보호·방화벽과 안전한 서버") : picture(sheet, 8, "서버 인프라와 네트워크");
    if (/테스트|품질/.test(unitTitle)) return picture(sheet, 3, "테스트와 결함 분석");
    if (/자료구조|정렬/.test(unitTitle)) return picture(sheet, 4, "정렬 알고리즘과 연결 리스트");
    if (/UML|아키텍처|인터페이스|자료 흐름|객체지향/.test(unitTitle)) return picture(sheet, 2, "소프트웨어 구성 요소와 아키텍처");
    return picture(sheet, 1, "소프트웨어 요구사항과 개발 계획");
  }
  if (/^건설안전(?:산업)?기사$/.test(stem)) {
    const sheet = "construction-safety";
    if (certSubject === "산업재해 예방 및 안전보건교육") return picture(sheet, 1, "현장 안전보건교육과 보호구 점검");
    if (certSubject === "인간공학 및 위험성 평가·관리") return /신뢰도|위험성/.test(unitTitle) ? picture(sheet, 3, "안전 시스템과 계측기 점검") : picture(sheet, 2, "인체 치수와 작업 자세");
    if (certSubject === "건설재료" || (certSubject === "건설재료및시공" && /재료/.test(unitTitle))) return picture(sheet, 7, "시멘트·골재·목재·강재의 재료 모형");
    if (/굴착|토공|흙막이/.test(unitTitle)) return picture(sheet, 4, "흙막이와 굴착 단면");
    if (/콘크리트|거푸집|동바리/.test(unitTitle)) return picture(sheet, 5, "철근콘크리트와 거푸집 지지 구조");
    if (/철골|접합/.test(unitTitle)) return picture(sheet, 6, "철골 보와 기둥의 접합부");
    if (/추락|비계/.test(unitTitle)) return picture(sheet, 8, "비계의 작업발판과 난간");
    if (/양중|건설기계/.test(unitTitle)) return picture(sheet, 9, "크레인과 줄걸이");
    return picture(sheet, 1, "건설현장 안전관리");
  }
  if (stem === "위험물기능사") {
    const sheet = "hazmat-craft";
    if (certSubject === "화재예방과 소화방법") {
      if (/소화설비|경보/.test(unitTitle)) return picture(sheet, 3, "스프링클러·호스릴·소화펌프");
      if (/소화약제|소화원리|소화기구/.test(unitTitle)) return picture(sheet, 2, "휴대용 소화기 외형");
      if (/안전관리/.test(unitTitle)) return picture(sheet, 9, "위험물 저장 창고와 환기설비의 개념");
      return picture(sheet, 1, "열·연료·산소의 연소 요소");
    }
    if (/기초 화학/.test(unitTitle)) return picture(sheet, 4, "분자 모형과 실험기구");
    if (/제4류/.test(unitTitle)) return picture(sheet, 6, "인화성 액체용 용기와 안전 보관함");
    if (/제조소|저장시설|취급설비/.test(unitTitle)) return picture(sheet, 7, "옥외탱크와 지하탱크의 개념 단면");
    if (/허가|안전관리/.test(unitTitle)) return picture(sheet, 8, "이동탱크·정전기 접지 장치와 유출 방지 설비");
    return picture(sheet, 5, "위험물 용기와 위험성 경고 표지의 예");
  }
  if (stem === "위험물산업기사") {
    const sheet = "hazmat";
    if (certSubject === "물질의 물리·화학적 성질") {
      if (/산화환원|전기화학/.test(unitTitle)) return picture(sheet, 3, "전지의 전극과 염다리");
      if (/용액|농도|산과 염기/.test(unitTitle)) return picture(sheet, 2, "산·염기 적정 실험기구");
      return picture(sheet, 1, "실험 저울과 눈금실린더·분자 모형");
    }
    if (certSubject === "화재예방과 소화방법") {
      if (/소화설비|경보|안전관리/.test(unitTitle)) return picture(sheet, 6, "스프링클러와 펌프·유수검지장치");
      if (/소화약제|소화원리|소화기구/.test(unitTitle)) return picture(sheet, 5, "소화기·포 방출기·호스");
      return picture(sheet, 4, "열·가연물·산소의 연소 요소");
    }
    if (/제조소|저장시설|취급설비/.test(unitTitle)) return picture(sheet, 8, "옥외탱크 방유제와 지하탱크");
    if (/허가|안전관리/.test(unitTitle)) return picture(sheet, 9, "이동탱크·접지 장치와 유출 방지 시설");
    return picture(sheet, 7, "분리 저장된 위험물 용기와 안전 표지");
  }
  if (stem === "소방설비산업기사기계") {
    const sheet = "fire-industrial-mechanical";
    if (certSubject === "소방원론" || certSubject === "소방관계법규") return chapterIllustration("소방설비기사전기분야", unitTitle, certSubject);
    if (certSubject === "소방유체역학") {
      if (/소화약제|화학/.test(unitTitle)) return picture("fire-electrical", 3, "소화기와 스프링클러 헤드");
      if (/펌프|송풍기/.test(unitTitle)) return picture(sheet, 3, "원심펌프 임펠러·볼류트 단면");
      if (/유체의 성질|정수압|열역학/.test(unitTitle)) return picture(sheet, 1, "U자관 액주계와 압력계");
      return picture(sheet, 2, "유량계와 관 이음·밸브");
    }
    if (/스프링클러/.test(unitTitle)) return picture(sheet, 5, "스프링클러 헤드 세 종류와 유수검지장치");
    if (/포소화|물분무/.test(unitTitle)) return picture(sheet, 6, "포 약제 탱크와 혼합·방출 장치");
    if (/가스계/.test(unitTitle)) return picture(sheet, 7, "가스계 소화용기 및 휴대용 소화기");
    if (/제연|피난/.test(unitTitle)) return picture(sheet, 8, "제연 송풍기·덕트·댐퍼와 피난계단");
    if (/소화용수|연결송수/.test(unitTitle)) return picture(sheet, 9, "옥외소화전·송수구 및 배관 밸브");
    return picture(sheet, 4, "옥내소화전함과 호스·관창");
  }
  if (stem === "소방설비산업기사전기") {
    const sheet = "fire-industrial";
    if (certSubject === "소방원론" || certSubject === "소방관계법규") return chapterIllustration("소방설비기사전기분야", unitTitle, certSubject);
    if (certSubject === "소방전기일반") {
      if (/정전계|자기|전기기기/.test(unitTitle)) return picture(sheet, 2, "전자석과 변압기의 철심·코일");
      if (/반도체|제어/.test(unitTitle)) return picture(sheet, 3, "다이오드·트랜지스터·릴레이 및 회로기판");
      return picture(sheet, 1, "전기 계측기와 저항·전원");
    }
    if (/감지기/.test(unitTitle)) return picture(sheet, 4, "연기감지기와 열감지기의 개념 단면");
    if (/수신기|발신기/.test(unitTitle)) return picture(sheet, 5, "수신기와 수동 발신기");
    if (/비상경보|비상방송|속보/.test(unitTitle)) return picture(sheet, 6, "경종·시각경보장치·방송 스피커");
    if (/피난유도|비상조명/.test(unitTitle)) return picture(sheet, 7, "피난구 유도등과 비상조명등");
    if (/비상전원|전기보호/.test(unitTitle)) return picture(sheet, 8, "축전지와 충전장치·보호 퓨즈");
    return picture(sheet, 9, "소화설비 제어반·압력스위치·전동기 기동 접촉기");
  }
  if (stem === "소방설비기사기계분야") {
    const sheet = "fire-mechanical";
    if (certSubject === "소방원론" || certSubject === "소방관계법규") return chapterIllustration("소방설비기사전기분야", unitTitle, certSubject);
    if (certSubject === "소방유체역학") {
      if (/소화약제|화학/.test(unitTitle)) return picture("fire-electrical", 3, "소화기와 스프링클러 헤드");
      if (/펌프|송풍기/.test(unitTitle)) return picture(sheet, 3, "원심펌프의 임펠러와 흡입·토출부");
      if (/유체의 성질|정수압|열역학/.test(unitTitle)) return picture(sheet, 1, "압력계와 유체 수두 측정");
      return picture(sheet, 2, "벤투리관과 압력 측정 지점");
    }
    if (/스프링클러/.test(unitTitle)) return picture(sheet, 5, "습식 스프링클러 배관과 헤드");
    if (/포소화|물분무/.test(unitTitle)) return picture(sheet, 6, "포 소화약제 저장장치와 혼합기");
    if (/가스계/.test(unitTitle)) return picture(sheet, 7, "가스계 소화약제 용기와 집합관");
    if (/제연|피난/.test(unitTitle)) return picture(sheet, 8, "제연 덕트와 송풍기");
    if (/소화용수|연결송수/.test(unitTitle)) return picture(sheet, 9, "송수구·소화전과 배관 밸브");
    return picture(sheet, 4, "소화수조와 가압송수장치 및 옥내소화전");
  }
  if (stem === "소방설비기사전기분야") {
    const sheet = "fire-electrical";
    if (certSubject === "소방원론") {
      if (/소화/.test(unitTitle)) return picture(sheet, 3, "소화기와 스프링클러 헤드");
      if (/열전달|화재 거동|건축/.test(unitTitle)) return picture(sheet, 2, "화재 구획 내 연기층과 기류");
      if (/전기화재/.test(unitTitle)) return picture(sheet, 5, "소방전기 보호 및 경보 장치");
      return picture(sheet, 1, "연소의 세 가지 요소");
    }
    if (certSubject === "소방전기일반") return /제어|반도체/.test(unitTitle) ? picture(sheet, 5, "제어반과 릴레이") : picture(sheet, 4, "전원·저항·콘덴서와 코일 측정 실험");
    if (certSubject === "소방관계법규") return /기본법|소방활동/.test(unitTitle) ? picture(sheet, 8, "소방용수시설 및 송수구 점검") : picture(sheet, 9, "소방시설의 안전관리와 점검");
    if (/감지기/.test(unitTitle)) return picture(sheet, 6, "연기·열 감지기의 구조 예시");
    if (/피난|방송|경보/.test(unitTitle)) return picture(sheet, 7, "피난구 유도등과 경보 기구");
    if (/비상전원|수신기|전기보호/.test(unitTitle)) return picture(sheet, 5, "소방 수신기 및 릴레이 모듈");
    return picture(sheet, 9, "소방설비 제어반 점검");
  }
  if (stem === "전기공사산업기사") {
    const sheet = "electrical-construction-industrial";
    if (certSubject === "전기응용") {
      if (/조명|광원/.test(unitTitle)) return picture(sheet, 2, "형광등·백열등·LED 조명 기구");
      if (/전열|용접|가열/.test(unitTitle)) return picture(sheet, 3, "고주파 유도 가열 장치");
      if (/화학|전지/.test(unitTitle)) return picture(sheet, 1, "망간 건전지와 알칼리 건전지 구조");
      if (/철도|전동력/.test(unitTitle)) return picture(sheet, 4, "유도전동기의 회전자와 고정자");
      if (/반도체|전자|제어/.test(unitTitle)) return picture("electrical-construction", 6, "전력 반도체 부품과 회로 기판");
      return picture(sheet, 5, "배관·배선과 접속 재료");
    }
    if (certSubject === "전기기기" && /유도기/.test(unitTitle)) return picture(sheet, 4, "농형 유도전동기와 단상 전동기");
    if (certSubject === "전력공학" && /전선로|배전|송전|선로/.test(unitTitle)) return picture(sheet, 6, "가공 송전선과 배전용 변압기");
    if (certSubject === "전기설비기술기준" && /배선|배관/.test(unitTitle)) return picture(sheet, 5, "전선관과 케이블 접속 부속품");
    return chapterIllustration("전기산업기사", unitTitle, certSubject);
  }
  if (stem === "전기공사기사") {
    const sheet = "electrical-construction";
    if (certSubject === "전기응용 및 공사재료") {
      if (/조명|광원/.test(unitTitle)) return picture(sheet, 1, "조명 기구와 광도 측정");
      if (/전열|용접|가열/.test(unitTitle)) return picture(sheet, 2, "산업용 전기로와 발열체");
      if (/화학|전지/.test(unitTitle)) return picture(sheet, 3, "전기분해와 도금 실험");
      if (/철도|전동력/.test(unitTitle)) return picture(sheet, 5, "전기철도 전차선과 팬터그래프");
      if (/반도체|전자|제어/.test(unitTitle)) return picture(sheet, 6, "전력 반도체 부품과 회로 기판");
      return picture(sheet, 4, "전선관과 공사재료");
    }
    if (certSubject === "전기설비기술기준") {
      if (/철도/.test(unitTitle)) return picture(sheet, 5, "전기철도 가선 설비");
      if (/배선|배관/.test(unitTitle)) return picture(sheet, 4, "전선관과 접속 부속품");
    }
    return chapterIllustration("전기기사", unitTitle, certSubject);
  }
  if (stem === "전기산업기사") {
    const sheet = "electrical-industrial";
    if (certSubject === "전기자기학") return /자계|자기|유도/.test(unitTitle)
      ? picture(sheet, 2, "환상 철심과 코일") : picture(sheet, 1, "전극판과 유전체");
    if (certSubject === "전력공학") {
      if (/발전/.test(unitTitle)) return picture("electrical-engineer", 5, "수력발전소의 수차와 발전기");
      if (/보호|변전|고장/.test(unitTitle)) return picture(sheet, 4, "전력 변압기와 변전설비");
      return picture(sheet, 3, "가공 배전선과 주상변압기");
    }
    if (certSubject === "전기기기") {
      if (/변압/.test(unitTitle)) return picture(sheet, 4, "유입 변압기의 철심·권선 용기와 부싱");
      if (/직류/.test(unitTitle)) return picture(sheet, 5, "직류기의 정류자와 전기자");
      return picture(sheet, 6, "유도전동기의 회전자와 고정자");
    }
    if (certSubject === "회로이론") return /교류|주파수|응답|과도/.test(unitTitle)
      ? picture(sheet, 8, "교류 파형과 전기 계측 기구") : picture(sheet, 7, "저항·콘덴서·코일 실험 부품");
    if (/가공|전선로/.test(unitTitle)) return picture(sheet, 3, "가공전선의 지지와 절연 설비");
    return picture(sheet, 9, "전선관·접속함과 보호 설비");
  }
  if (stem === "전기기사") {
    const sheet = "electrical-engineer";
    if (certSubject === "전기자기학") return /자계|자기|유도/.test(unitTitle)
      ? picture(sheet, 2, "자석과 코일의 자기 현상") : picture(sheet, 1, "동축 도체와 유전체의 단면");
    if (certSubject === "전력공학") {
      if (/발전/.test(unitTitle)) return picture(sheet, 5, "수력발전소의 수차와 발전기");
      if (/보호|변전|고장/.test(unitTitle)) return picture(sheet, 4, "변전소 전력 계통 설비");
      return picture(sheet, 3, "고압 가공송전선과 철탑");
    }
    if (certSubject === "전기기기") {
      if (/변압/.test(unitTitle)) return picture("electrician", 4, "변압기 철심과 권선");
      if (/직류/.test(unitTitle)) return picture("electrician", 5, "직류기의 전기자와 정류자");
      if (/제어|정류/.test(unitTitle)) return picture(sheet, 8, "전동기와 제어기");
      return picture(sheet, 6, "회전 전기기기의 고정자와 회전자");
    }
    if (/회로이론/.test(certSubject ?? "")) return /제어|응답|논리/.test(unitTitle)
      ? picture(sheet, 8, "서보 모터와 제어 장치") : picture(sheet, 7, "오실로스코프와 RLC 소자");
    if (/가공|전선로/.test(unitTitle)) return picture(sheet, 3, "가공전선의 절연과 지지 구조");
    if (/배선|배관/.test(unitTitle)) return picture("electrician", 7, "배관 및 배선 부속품");
    return picture(sheet, 9, "배전반과 보호기구 배치");
  }
  if (stem === "전기기능사") {
    if (certSubject === "전기이론") {
      if (/자기|유도/.test(unitTitle)) return picture("electrician", 2, "철심과 코일의 자기장");
      if (/정전|콘덴서/.test(unitTitle)) return picture("electrician", 3, "전극판과 유전체로 이루어진 콘덴서");
      return picture("electrician", 1, "저전압 전기 회로 측정 실험");
    }
    if (certSubject === "전기기기") {
      if (/직류/.test(unitTitle)) return picture("electrician", 5, "직류전동기의 회전자와 정류자");
      if (/변압/.test(unitTitle)) return picture("electrician", 4, "변압기 철심과 권선");
      if (/발전소/.test(unitTitle)) return picture("electrician", 9, "발전과 전력 공급 설비");
      return picture("electrician", 6, "유도전동기의 고정자와 회전자");
    }
    if (/배전|수변전/.test(unitTitle)) return picture("electrician", 9, "변전소와 가공 배전 설비");
    if (/보호|안전/.test(unitTitle)) return picture("electrician", 8, "배전반과 전기 보호 기구");
    return picture("electrician", 7, "전선관 및 배선 부속품");
  }
  if (/^공인중개사-[12]차$/.test(stem)) {
    const subject = certSubject ?? "";
    if (subject === "부동산학개론") {
      if (/감정|평가/.test(unitTitle)) return picture("estate-market", 2, "주택의 가치를 조사하는 감정평가 장면");
      if (/투자|금융/.test(unitTitle)) return picture("estate-market", 3, "부동산 투자와 금융 계산");
      if (/개발|정책/.test(unitTitle)) return picture("estate-market", 8, "도시 내 토지이용계획 모형");
      return picture("estate-market", 1, "주택 시장에서 거래를 상담하는 사람들");
    }
    if (/민법/.test(subject)) {
      if (/담보/.test(unitTitle)) return picture("estate-law", 3, "주택을 담보로 하는 금융 관계");
      if (/특별법|임대/.test(unitTitle)) return picture("estate-law", 1, "임대주택의 하자를 확인하는 임대인과 임차인");
      if (/용익/.test(unitTitle)) return picture("estate-market", 5, "부동산의 사용권을 넘겨주는 장면");
      if (/물권|소유|점유/.test(unitTitle)) return picture("estate-market", 6, "토지 경계 분쟁에 대한 법원 심리");
      return picture("estate-law", 2, "부동산 거래계약을 체결하는 당사자");
    }
    if (/중개실무/.test(subject)) {
      if (/계약|거래/.test(unitTitle)) return picture("estate-market", 4, "매매 계약 서류와 주택 열쇠");
      return picture("estate-market", 7, "부동산 중개사와 고객의 매물 상담");
    }
    if (subject === "부동산공법") {
      if (/농지/.test(unitTitle)) return picture("estate-law", 6, "밭과 논, 과수원의 토지 이용");
      if (/건축|정비/.test(unitTitle)) return picture("estate-law", 8, "건축물의 공사 및 보수 장면");
      return picture("estate-market", 8, "주거·상업·녹지 구역을 표현한 도시 계획 모형");
    }
    if (/공시법령/.test(subject)) {
      if (/측량|이동/.test(unitTitle)) return picture("estate-law", 4, "토지 경계점을 측량하는 장면");
      if (/지목|경계|지적/.test(unitTitle)) return picture("estate-market", 9, "인접 필지의 경계를 조사하는 측량사");
      if (/등기/.test(unitTitle)) return picture("estate-law", 5, "부동산 등기 서류를 접수하는 장면");
      if (/양도|임대/.test(unitTitle)) return picture("estate-law", 9, "부동산 양도와 대금 지급");
      return picture("estate-law", 7, "보유 부동산과 세금 계산");
    }
  }
  if (/^산업안전(?:산업)?기사$/.test(stem)) {
    let subject = certSubject ?? "";
    if (subject === "기계·기구 및 건설공사 안전관리") {
      subject = /건설|굴착|흙막이|거푸집|동바리|추락|비계/.test(unitTitle) ? "건설공사 안전 관리" : "기계·기구 및 설비 안전 관리";
    }
    if (subject === "전기 및 화학설비 안전 관리") {
      subject = /전기|접지|정전기|낙뢰|감전/.test(unitTitle) ? "전기설비 안전 관리" : "화학설비 안전 관리";
    }
    if (/산업재해 예방/.test(subject)) {
      if (/교육|심리/.test(unitTitle)) return picture("industrial-management", 3, "작업 전 안전교육을 진행하는 감독자와 근로자");
      if (/재해 원인|예방 이론/.test(unitTitle)) return picture("industrial-management", 2, "작업장 위험 통제와 보호구의 예시");
      return picture("industrial-management", 1, "작업장 안전점검을 수행하는 안전관리자");
    }
    if (/인간공학/.test(subject)) {
      if (/작업부하|근골격/.test(unitTitle)) return picture("industrial-management", 6, "모형을 활용한 중량물 취급 자세의 비교");
      if (/시스템|정보|신뢰도|위험성/.test(unitTitle)) return picture("industrial-management", 5, "산업 제어판과 표시장치를 확인하는 작업자");
      return picture("industrial-management", 4, "모니터와 의자를 배치한 인체공학 작업공간");
    }
    if (/기계/.test(subject)) {
      if (/프레스|전단기/.test(unitTitle)) return picture("industrial-management", 8, "기계 프레스와 방호 구조");
      if (/운반|하역|양중/.test(unitTitle)) return picture("industrial-management", 9, "컨베이어와 기계 방호장치");
      return picture("industrial-management", 7, "기계 회전부와 보호 가드");
    }
    if (/전기/.test(subject)) {
      if (/작업|정비/.test(unitTitle)) return picture("industrial-engineering", 2, "전기설비 스위치를 잠그는 잠금장치 모형");
      if (/정전기|감전/.test(unitTitle)) return picture("industrial-engineering", 3, "전기설비와 전선 점검에 사용하는 측정기");
      return picture("industrial-engineering", 1, "전기 분전반의 차단기와 배선");
    }
    if (/화학/.test(subject)) {
      if (/환기|누출/.test(unitTitle)) return picture("industrial-engineering", 5, "국소배기 후드와 산업용 환기 덕트");
      if (/위험물|연소|화재/.test(unitTitle)) return picture("industrial-engineering", 6, "위험물 보관시설과 용기");
      return picture("industrial-engineering", 4, "화학 공정의 용기·배관과 압력방출장치");
    }
    if (/건설/.test(subject)) {
      if (/굴착|토질/.test(unitTitle)) return picture("industrial-engineering", 9, "굴착 구간의 흙막이 지지 구조");
      if (/양중|기계|운반/.test(unitTitle)) return picture("industrial-engineering", 8, "건설 현장의 타워크레인과 출입 통제 구역");
      return picture("industrial-engineering", 7, "건설 현장 비계와 작업발판 구조");
    }
    return picture("industrial-management", 1, "작업 현장의 안전점검");
  }
  if (/^미용사(?:일반|피부|네일)$/.test(stem)) {
    const topic = `${certSubject ?? ""} ${unitTitle}`;
    if (/공중보건|공중위생|소독|멸균|법규/.test(topic)) return picture("beauty-tools", 1, "소독 및 위생 관리를 위한 미용 도구");
    if (/해부생리|피부 구조|피부의 구조/.test(topic)) return picture("beauty-basics", 4, "피부의 층과 구조를 보여 주는 모형");
    if (/화장품 원료|제형|유화/.test(topic)) return picture("beauty-tools", 4, "화장품의 수상과 유상을 나타낸 모형");
    if (/화장품|마스크|팩/.test(topic)) return picture("beauty-tools", 5, "피부 관리용 마스크와 도포 도구");
    if (/피부미용기기/.test(topic)) return picture("beauty-tools", 6, "피부미용 관리 기구");
    if (/피부학|피부미용학/.test(topic)) return /마사지|테크닉|신체/.test(topic) ? picture("beauty-basics", 6, "피부미용 매뉴얼 테크닉 실습") : /클렌징/.test(topic) ? picture("beauty-basics", 5, "화장솜을 사용하는 클렌징") : picture("beauty-basics", 4, "피부의 층과 구조를 보여 주는 모형");
    if (stem === "미용사네일") {
      if (/아크릴|인조|연장/.test(unitTitle)) return picture("beauty-tools", 8, "아크릴 네일 브러시와 파우더");
      if (/젤|팁/.test(unitTitle)) return picture("beauty-basics", 9, "젤 네일 도포 도구와 경화 램프");
      if (/관리|도구/.test(unitTitle)) return picture("beauty-basics", 8, "파일과 인조 네일 팁을 활용한 쉐입 연습");
      return picture("beauty-basics", 7, "손톱 단면 구조 모형");
    }
    if (stem === "미용사피부") return picture("beauty-basics", 4, "피부 구조의 교육용 단면 모형");
    if (/모발|두피|샴푸/.test(unitTitle)) return picture("beauty-basics", 2, "모발 표면의 겹쳐진 모표피 구조");
    if (/퍼머|펌|웨이브/.test(unitTitle)) return picture("beauty-tools", 2, "퍼머 로드와 모발 블로킹 연습");
    if (/드라이|스타일링/.test(unitTitle)) return picture("beauty-tools", 3, "헤어드라이어와 라운드 브러시");
    if (/컬러|염색|탈색/.test(unitTitle)) return picture("beauty-basics", 3, "다양한 모발 색상을 비교하는 헤어 컬러 차트");
    if (/손발|네일/.test(unitTitle)) return picture("beauty-basics", 8, "네일 파일과 연습용 팁");
    return picture("beauty-basics", 1, "미용 가위와 빗을 이용한 커트 연습");
  }
  if (/^컴퓨터활용능력-/.test(stem)) {
    if (certSubject === "데이터베이스 일반") return picture("computer", 9, "관계형 데이터베이스의 연결된 테이블");
    if (certSubject === "스프레드시트 일반") {
      if (/함수|수식|참조/.test(unitTitle)) return picture("computer", 7, "스프레드시트에서 조회 조건과 결과 셀을 비교하는 장면");
      if (/분석|차트|매크로/.test(unitTitle)) return picture("computer", 8, "피벗 테이블과 차트를 이용한 자료 분석");
      return picture("computer", 6, "스프레드시트의 셀과 선택 범위");
    }
    if (/운영체제|Windows|파일/.test(unitTitle)) return picture("computer", 2, "운영체제의 파일과 폴더 관리");
    if (/멀티미디어|영상|그래픽/.test(unitTitle)) return picture("computer", 3, "래스터 픽셀과 벡터 곡선의 표현");
    if (/네트워크|인터넷|통신/.test(unitTitle)) return picture("computer", 4, "라우터를 중심으로 연결된 네트워크");
    if (/보안|암호/.test(unitTitle)) return picture("computer", 5, "데이터 암호화와 정보 보호");
    return picture("computer", 1, "컴퓨터의 내부 구성 장치");
  }
  if (/행정학/.test(stem)) {
    if (/조직|인사/.test(unitTitle)) return picture("administration", 2, "조직 내 구성원과 팀 사이의 관계");
    if (/예산|재무/.test(unitTitle)) return picture("administration", 3, "정부 재무와 예산 관리");
  }
  if (/과학/.test(stem)) {
    if (/생물|유전|생명/.test(unitTitle)) return picture("science", 5, "생물의 세포 모형");
    if (/화학|물질|반응/.test(unitTitle)) return picture("science", 4, "물질의 분자 구조와 화학 실험");
  }
  if (/통계학/.test(stem) && /확률|분포/.test(unitTitle)) return picture("science", 2, "주사위와 공을 선택하는 확률 실험");
  return subjectPictures.find(([pattern]) => pattern.test(stem))?.[1];
}

export function illustrationPath(illustration: Illustration) {
  return `/study-illustrations/${illustration.sheet}-${String(illustration.panel).padStart(2, "0")}.webp`;
}
