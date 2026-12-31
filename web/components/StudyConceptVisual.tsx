import { useState, type ReactNode } from "react";
import styles from "./study-visual.module.css";
import { chapterIllustration, illustrationPath } from "@/lib/study-illustrations";

export type SourceVisual = { topic: string; explanation: string; paths: string[] };
export type VisualCatalog = Record<string, SourceVisual[]>;
type Diagram = {
  id: string;
  subject: RegExp;
  topic: RegExp;
  title: string;
  circuit?: "resistors" | "rlc" | "transformer" | "threePhase" | "rectifier" | "bridge" | "capacitors" | "powerline" | "feedback" | "sequence" | "coax" | "splitPhase" | "electrolysis";
  steps?: string[];
  table?: string[][];
  bars?: { label: string; value: number }[];
  highlights?: string[];
  formula?: string;
  explanation: string;
};

const diagrams: Diagram[] = [
  { id: "construction-industrial-battery", subject: /^전기공사산업기사$/, topic: /망간건전지|망간 건전지|감극제|건전지.*분극/, title: "망간건전지의 구성", table: [["부분","역할"],["아연 용기","음극 활물질"],["이산화망간","양극 활물질·감극제"],["탄소봉","집전체"],["전해질","이온 이동"]], explanation: "망간 건전지에서 이산화망간이 분극에 따른 전압 저하를 줄이는 감극제로 작용한다." },
  { id: "construction-industrial-induction", subject: /^전기공사산업기사$/, topic: /유도가열|유도 가열|와전류 가열/, title: "고주파 유도 가열", steps: ["교류 전원","코일의 변화 자기장","금속 내 와전류","저항에 의한 발열"], explanation: "도전성 피가열물에 유도된 와전류가 저항을 만나 열을 발생시킨다. 가열 깊이는 주파수와 재료 특성의 영향을 받는다." },
  { id: "construction-electrolysis", subject: /^전기공사(?:산업)?기사$/, topic: /전기분해|전기도금|전해도금|패러데이|전해질/, title: "전기분해·전기도금의 전극", circuit: "electrolysis", formula: "m = MIt/(nF)", explanation: "전해조에서 양극은 산화, 음극은 환원이 일어난다. 전기도금할 금속 물체를 음극에 연결한다. 석출량은 전류와 시간에 비례한다." },
  { id: "construction-light", subject: /^전기공사(?:산업)?기사$/, topic: /조도|광도|광속|휘도|배광/, title: "광원과 조도", formula: "E = I cosθ / r²", table: [["물리량","단위"],["광속 Φ","lm"],["광도 I","cd"],["조도 E","lx"],["휘도 L","cd/m²"]], explanation: "점광원의 조도는 광원 방향의 광도에 비례하고 거리 제곱에 반비례한다. 경사 입사 시 코사인을 곱한다." },
  { id: "construction-heat", subject: /^전기공사(?:산업)?기사$/, topic: /전열|발열|가열|전기용접|열량/, title: "전기에너지가 열로 바뀌는 과정", formula: "Q = I²Rt = VIt (J)", steps: ["전기 입력","저항·유도·유전 가열","열 전달","피가열물"], explanation: "저항 발열의 경우 전기에너지가 줄열로 변환된다. 실제 유효열은 열효율을 고려한다." },
  { id: "construction-pe", subject: /^전기공사(?:산업)?기사$/, topic: /보호도체.*단면적|공통접지|통합접지/, title: "보호도체 단면적과 고장전류", formula: "S = √(I²t)/k", steps: ["절연 고장","고장전류 I","차단시간 t","도체 열내량 S"], explanation: "단시간 단열 조건에서 I와 t가 증가할수록 필요한 단면적이 커진다. 계수 k는 도체와 절연 재료 및 온도 조건에 따라 정한다." },
  { id: "industrial-neutral", subject: /^전기(?:공사)?산업기사$/, topic: /중성선 단선|중성선.*전압분배/, title: "단상 3선식에서 중성선 단선 시 전압 분배", circuit: "splitPhase", formula: "V₁ = V × R₁/(R₁ + R₂ + Rline)", explanation: "중성선이 끊어진 이상적 저항회로의 경우 두 부하와 선로저항이 직렬이 된다. 부하가 불평형이면 양쪽 전압도 달라진다." },
  { id: "engineer-coax", subject: /^전기(?:산업|공사|공사산업)?기사$/, topic: /동축|원통형 콘덴서|원통 도체/, title: "동축 도체의 전계와 정전용량", circuit: "coax", formula: "E(r) = λ/(2πεr) · C′ = 2πε/ln(b/a)", explanation: "내도체 반지름 a, 외도체 내반지름 b인 이상적 동축 구조에서 단위길이당 정전용량을 계산한다." },
  { id: "engineer-powerline", subject: /^전기(?:산업|공사|공사산업)?기사$/, topic: /4단자|공칭 π|π형|송전선로 정수|공칭 파이/, title: "공칭 π형 송전선 등가회로", circuit: "powerline", formula: "A = D = 1 + ZY/2 · B = Z · C = Y(1 + ZY/4)", explanation: "양 끝에 분로 어드미턴스 Y/2, 가운데 직렬 임피던스 Z가 있는 선로 모형이다." },
  { id: "engineer-feedback", subject: /^전기(?:산업|공사|공사산업)?기사$/, topic: /블록선도|폐루프|피드백|귀환 제어|전달함수/, title: "음의 피드백 제어계", circuit: "feedback", formula: "C(s)/R(s) = G(s)/(1 + G(s)H(s))", explanation: "출력 C를 H를 통해 합산점으로 되돌리고 입력과 비교해 오차를 형성한다." },
  { id: "engineer-sequence", subject: /^전기(?:산업|공사|공사산업)?기사$/, topic: /1선 지락|1선지락|일선지락|영상임피던스|대칭좌표/, title: "1선 지락의 대칭분 등가망", circuit: "sequence", formula: "Iₐ = 3Eₐ/(Z₁ + Z₂ + Z₀ + 3Zf)", explanation: "정상·역상·영상 회로를 직렬 결합해 고장전류를 계산한다." },
  { id: "engineer-power-flow", subject: /^전기(?:산업|공사|공사산업)?기사$/, topic: /발전.*계통|전력 계통|전력계통|송전.*변전/, title: "발전부터 배전까지", steps: ["발전기\n전력 생산","승압변압기\n전압 상승","송전선로\n대용량 전송","변전소\n전압 변환","배전선로\n수용가 공급"], explanation: "송전전압을 높이면 같은 전력에서 전류를 줄여 저항손실을 낮출 수 있다." },
  { id: "engineer-power-utilization", subject: /^전기(?:산업|공사|공사산업)?기사$/, topic: /수용률|부등률|부하율/, title: "부하 특성 세 가지", table: [["지표","계산"],["수용률","최대수요 ÷ 설비용량"],["부등률","개별 최대수요의 합 ÷ 합성 최대수요"],["부하율","평균수요 ÷ 최대수요"]], explanation: "수용률·부하율은 백분율, 부등률은 무차원비로 구분한다." },
  { id: "electric-resistors", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /직렬.*저항|병렬.*저항|저항.*접속|합성저항|옴의 법칙|키르히호프/, title: "직렬·병렬 저항 회로", circuit: "resistors", formula: "직렬 R = R₁ + R₂ · 병렬 1/R = 1/R₁ + 1/R₂", explanation: "직렬은 전류가 같고 전압이 분배된다. 병렬은 양단 전압이 같고 전류가 분배된다." },
  { id: "electric-rlc", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /임피던스|리액턴스|직렬공진|직렬 공진|RLC/, title: "RLC 직렬 회로와 공진", circuit: "rlc", formula: "Z = R + j(ωL − 1/ωC) · f₀ = 1/(2π√LC)", explanation: "공진점에서 두 리액턴스가 상쇄되며 임피던스는 R이 된다." },
  { id: "electric-bridge", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /휘트스톤|브리지|브릿지/, title: "휘트스톤 브리지의 평형", circuit: "bridge", formula: "R₁/R₂ = R₃/R₄", explanation: "가운데 검류계에 전류가 흐르지 않을 때 두 가지의 분압비가 같다. 이 관계로 미지 저항을 구한다." },
  { id: "electric-capacitors", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /콘덴서.*(직렬|병렬|접속)|정전용량|커패시터/, title: "콘덴서의 직렬·병렬 접속", circuit: "capacitors", formula: "직렬 1/C = 1/C₁ + 1/C₂ · 병렬 C = C₁ + C₂", explanation: "직렬에서 각 콘덴서의 전하량은 같고, 병렬에서 각 콘덴서의 전압은 같다." },
  { id: "electric-three-phase", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /Y결선|Y 결선|델타|△결선|Δ결선|삼상|3상 전력/, title: "평형 3상 Y결선과 Δ결선", circuit: "threePhase", table: [["구분","선간전압","선전류"],["Y","√3×상전압","상전류"],["Δ","상전압","√3×상전류"]], explanation: "전압·전류의 선간값과 상값을 구별하면 평형 삼상 전력은 √3VIcosθ로 계산할 수 있다." },
  { id: "electric-transformer", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /변압기|권수비|승압기/, title: "이상적인 단상 변압기", circuit: "transformer", formula: "V₁/V₂ = N₁/N₂ = I₂/I₁", explanation: "1차와 2차 권선은 자속으로 결합한다. 권수비로 전압비와 전류비를 구한다." },
  { id: "electric-diode", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /반파정류|반파 정류|다이오드|PN접합/, title: "단상 반파 정류 회로", circuit: "rectifier", explanation: "이상적 다이오드는 순방향 반주기에 도통하고 역방향 반주기에 차단한다. 부하에서 한 방향의 맥동 전압을 얻는다." },
  { id: "electric-motors", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /유도전동기|슬립|동기속도/, title: "유도전동기의 동기속도와 슬립", formula: "Nₛ = 120f/p · s = (Nₛ − N)/Nₛ", table: [["f","극수","동기속도"],["60 Hz","2극","3600 rpm"],["60 Hz","4극","1800 rpm"],["60 Hz","6극","1200 rpm"]], explanation: "전동 운전에서 회전자는 회전자계를 따라가므로 실제 속도가 동기속도보다 낮다." },
  { id: "electric-protection", subject: /^전기(?:기능사|기사|산업기사|공사기사|공사산업기사)$/, topic: /누전차단|과전류|퓨즈|접지|피뢰/, title: "전기설비 보호 장치의 역할", table: [["장치","주요 목적"],["퓨즈·과전류차단기","과부하·단락 보호"],["누전차단기","누설전류 검출과 차단"],["보호접지","감전 보호를 위한 고장전류 경로"],["피뢰기","과전압 제한"]], explanation: "기기별 보호 기능을 구분하고 정격 및 실제 시설 기준은 현행 KEC를 확인한다." },
  { id: "estate-demand", subject: /^공인중개사-1차$/, topic: /수요[·와]?공급|시장균형|탄력성/, title: "수요·공급과 균형의 변화", table: [["변화", "균형가격", "균형거래량"], ["수요 증가", "상승", "증가"], ["공급 증가", "하락", "증가"], ["수요 감소", "하락", "감소"], ["공급 감소", "상승", "감소"]], explanation: "다른 조건과 다른 곡선은 고정하고, 우하향하는 수요와 우상향하는 공급 곡선을 가정한 비교이다." },
  { id: "estate-capitalization", subject: /^공인중개사-1차$/, topic: /환원율|직접환원|수익환원|순영업소득/, title: "순영업소득과 수익가격", formula: "V = NOI ÷ R", table: [["순영업소득", "환원율", "수익가격"], ["2,000만원", "5%", "4억원"], ["2,000만원", "4%", "5억원"]], explanation: "직접환원법의 단순 예시이다. 소득이 일정하다는 조건에서 환원율이 낮을수록 수익가격은 높아진다." },
  { id: "estate-loan", subject: /^공인중개사-1차$/, topic: /대출|저당|LTV|DTI|DSCR/, title: "부동산 금융의 주요 계산", table: [["지표", "계산 관계"], ["LTV", "담보대출액 ÷ 담보가치"], ["DSCR", "순영업소득 ÷ 원리금 상환액"], ["DTI", "법정 범위의 연간 부채상환액 ÷ 연소득"]], explanation: "비율별 분자와 분모를 구분한다. 실제 금융규제 적용치는 시점과 대출 유형에 따라 달라진다." },
  { id: "estate-valuation", subject: /^공인중개사-1차$/, topic: /감정평가|원가법|거래사례비교|수익환원/, title: "감정평가의 세 접근법", table: [["방식", "대표 방법", "관점"], ["원가방식", "원가법", "재조달원가·감가수정"], ["비교방식", "거래사례비교법", "유사 거래사례"], ["수익방식", "수익환원법", "장래 경제적 이익"]], explanation: "같은 부동산에 대해 원가, 거래 사례, 수익에 따른 접근을 구분한다." },
  { id: "estate-legal-act", subject: /^공인중개사-1차$/, topic: /무효|취소|의사표시/, title: "무효와 취소의 효력", table: [["구분", "효력"], ["무효", "원칙적으로 처음부터 효력 없음"], ["취소할 수 있는 행위", "취소 전에는 유효, 취소하면 원칙적으로 소급하여 무효"]], explanation: "추인 및 제3자 보호 등 예외의 근거와 요건을 따로 검토한다." },
  { id: "estate-rights", subject: /^공인중개사-[12]차$/, topic: /지상권|지역권|전세권|용익물권|용익권/, title: "부동산 용익권의 비교", table: [["권리", "이용 관계"], ["지상권", "건물·공작물·수목 소유를 위한 타인 토지 이용"], ["지역권", "요역지 편익을 위한 승역지 이용"], ["전세권", "전세금을 지급하고 부동산 사용·수익"]], explanation: "물권의 성립과 효력, 등기 여부를 사례의 구체적 사정에 따라 판단한다." },
  { id: "estate-zoning", subject: /^공인중개사-2차$/, topic: /용도지역|용도지구|용도구역/, title: "토지이용 규제의 구분", table: [["구분", "기능"], ["용도지역", "토지 이용과 건축물 용도를 기본적으로 제한"], ["용도지구", "용도지역의 제한을 강화하거나 완화"], ["용도구역", "특정 정책 목적에 맞춰 별도 제한"]], explanation: "각 지정 목적과 결정 주체, 적용 법령을 구별한다." },
  { id: "estate-floor", subject: /^공인중개사-2차$/, topic: /건폐율|용적률/, title: "건폐율과 용적률 계산", table: [["지표", "분자", "분모"], ["건폐율", "건축면적", "대지면적"], ["용적률", "법정 산입 연면적", "대지면적"]], formula: "대지 200㎡ · 건축면적 100㎡ → 건폐율 50%", explanation: "지하층 등 용적률 산입에서 제외되는 면적은 건축법령의 요건을 확인한다." },
  { id: "estate-cadastre", subject: /^공인중개사-2차$/, topic: /지적공부|경계점좌표|대지권등록/, title: "지적공부별 주요 역할", table: [["공부", "주요 내용"], ["토지대장", "소재·지번·지목·면적·소유자"], ["지적도", "소재·지번·지목·경계"], ["경계점좌표등록부", "경계점 좌표"], ["공유지연명부", "공유자별 지분"]], explanation: "토지의 표시 등록과 권리 등기의 역할을 구분한다." },
  { id: "estate-register", subject: /^공인중개사-2차$/, topic: /등기기록 구조|갑구|을구|표제부/, title: "등기기록 읽기", table: [["부분", "기재 대상"], ["표제부", "토지·건물의 표시"], ["갑구", "소유권 관계"], ["을구", "저당권·전세권 등 소유권 외 권리"]], explanation: "권리의 순위와 말소 여부는 실제 등기의 접수일·번호 및 기록 내용을 함께 비교한다." },
  { id: "estate-tax", subject: /^공인중개사-2차$/, topic: /조세 분류|취득세 과세|재산세 과세|종합부동산세/, title: "부동산 거래 단계별 대표 세금", table: [["취득", "보유", "양도"], ["취득세", "재산세·종합부동산세", "양도소득세"]], explanation: "취득세와 재산세는 지방세, 종합부동산세와 양도소득세는 국세이다. 적용세율과 공제는 법령 시행 시점을 확인한다." },
  { id: "estate-capital-gain", subject: /^공인중개사-2차$/, topic: /양도차익|양도소득 과세표준/, title: "양도소득세 계산 순서", steps: ["양도가액", "취득가액·필요경비 차감", "양도차익", "장기보유특별공제 차감", "양도소득금액", "기본공제 차감", "과세표준"], explanation: "공제 적용 요건과 세율은 해당 양도연도에 따라 달라진다." },
  { id: "safety-hierarchy", subject: /^산업안전기사$/, topic: /위험성평가|위험성 평가|위험 저감|위험 감소|재해예방 대책|안전대책/, title: "위험요인을 줄이는 대책의 우선순위", steps: ["제거", "대체", "공학적 대책", "관리적 대책", "개인보호구"], explanation: "위험 자체를 없애거나 대체하는 방법부터 검토한다. 방호·격리 등 공학적 대책과 교육·안내·보호구를 위험 특성에 맞게 조합하고, 효과를 확인한다." },
  { id: "safety-rates", subject: /^산업안전기사$/, topic: /도수율|강도율|재해율|연천인율|재해 통계/, title: "재해 통계 지표 계산", table: [["지표", "분자", "분모", "계수"], ["도수율", "재해건수", "연근로시간", "1,000,000"], ["강도율", "근로손실일수", "연근로시간", "1,000"], ["연천인율", "연간 재해자 수", "근로자 수", "1,000"]], explanation: "기출에서 재해건수와 재해자 수, 근로손실일수를 구별한다. 근로손실일수의 법정 환산은 해당 시험 기준을 확인한다." },
  { id: "safety-fta", subject: /^산업안전기사$/, topic: /결함수|FTA|논리.?게이트|최소.?컷|최소.?패스/, title: "결함수 분석의 AND·OR 게이트", table: [["게이트", "상위 사건 발생 조건", "독립 사건 A·B의 확률"], ["AND", "두 사건 모두 발생", "P(A) × P(B)"], ["OR", "하나 이상 발생", "1 − (1−P(A))(1−P(B))"]], explanation: "독립인 기본사건을 전제로 한 계산이다. 결함수 분석은 정상사상에서 원인 쪽으로 내려가는 구조로 상위 사고의 발생 조건을 분석한다." },
  { id: "safety-reliability", subject: /^산업안전기사$/, topic: /신뢰도|직렬.?시스템|병렬.?시스템|고장률/, title: "독립 구성품의 시스템 신뢰도", table: [["구성", "성공 조건", "R₁=0.9, R₂=0.8"], ["직렬", "모두 작동", "0.9×0.8 = 0.72"], ["병렬", "하나 이상 작동", "1−0.1×0.2 = 0.98"]], explanation: "독립인 두 구성품을 가정한 단순 모델이다. 직렬은 신뢰도를 곱하고, 병렬은 모든 구성품이 실패할 확률을 1에서 빼서 계산한다." },
  { id: "safety-hazard-points", subject: /^산업안전기사$/, topic: /위험점|협착점|끼임점|물림점|접선물림점|절단점/, title: "기계의 주요 위험점", table: [["위험점", "움직임의 관계"], ["협착점", "왕복부와 고정부"], ["물림점", "회전하는 두 물체"], ["접선물림점", "회전체의 접선 방향 접촉"], ["절단점", "날과 소재의 절단 부분"]], explanation: "위험점 분류는 움직이는 부분과 고정 부분 또는 두 움직이는 부분의 상대 운동을 비교하는 문제에 쓰인다." },
  { id: "safety-press", subject: /^산업안전기사$/, topic: /프레스.*방호|양수조작|광전자식|가드식/, title: "프레스 방호의 기본 유형", table: [["유형", "원리"], ["가드식", "위험부 접근 차단"], ["양수조작식", "양손 조작 조건"], ["광전자식", "감지 영역 침범 검출"]], explanation: "기출에서 각 방식의 보호 원리를 구별한다. 실제 적용 가능 여부는 기계의 형식 및 정지 성능, 현행 기준에 따라 판단한다." },
  { id: "safety-electric", subject: /^산업안전기사$/, topic: /옴의 법칙|감전.*전류|전기저항|전류와 저항|전력 계산/, title: "전압·전류·저항과 전력 관계", table: [["항목", "관계식", "단위"], ["전압", "V = I × R", "V"], ["전류", "I = V ÷ R", "A"], ["전력", "P = V × I", "W"]], explanation: "기본 전기 계산에서 저항이 일정할 때 전압과 전류가 비례한다. 실제 감전 위험은 접촉 조건, 경로, 시간 등의 영향을 받는다." },
  { id: "safety-breaker", subject: /^산업안전기사$/, topic: /차단기|누전차단|퓨즈|접지/, title: "전기 보호장치 비교", table: [["구성", "개념"], ["과전류 보호", "과부하·단락 전류에 대한 보호"], ["누전 보호", "누설전류 등 검출"], ["접지", "도전성 부위의 전위 및 고장전류 경로 관리"]], explanation: "각 보호 방식의 역할을 구별한다. 보호장치 선정 및 설치는 실제 설비 조건과 현행 전기·산업안전 기준을 따른다." },
  { id: "safety-combustion", subject: /^산업안전기사$/, topic: /연소의 조건|연소.*요소|연소의 3요소|연소의 4요소|소화 원리/, title: "연소와 소화의 관계", table: [["요소", "관련 소화 원리"], ["가연물", "연료 제거"], ["산소 공급", "질식"], ["점화원·열", "냉각"], ["연쇄반응", "억제"]], explanation: "연소의 지속 조건과 소화 원리를 연결해 기억한다. 실제 화재 대응은 화재 유형 및 현장 비상절차에 따른다." },
  { id: "safety-flammable", subject: /^산업안전기사$/, topic: /폭발한계|폭발 한계|연소한계|연소 범위|폭발범위/, title: "가연성 혼합물의 연소 범위", table: [["농도 구간", "기본 의미"], ["하한 미만", "연료 농도가 부족"], ["하한~상한", "조건 충족 시 연소 가능"], ["상한 초과", "산소에 비해 연료가 많음"]], explanation: "하한과 상한은 물질 및 온도·압력 등 조건에 따라 변한다. 상한 초과 혼합물도 공기가 유입되면 위험 범위로 이동할 수 있다." },
  { id: "safety-relief", subject: /^산업안전기사$/, topic: /안전밸브|파열판|압력방출/, title: "압력방출 장치의 원리", table: [["종류", "동작 방식"], ["안전밸브", "설정 압력에서 열려 방출"], ["파열판", "지정 조건에서 판이 파열되어 방출"]], explanation: "안전밸브와 파열판은 압력방출 방식이 다르다. 실제 설계는 유체·압력·방출경로와 적용 규격을 검토해야 한다." },
  { id: "safety-construction-fall", subject: /^산업안전기사$/, topic: /안전난간|개구부|작업발판|추락 방지|추락재해/, title: "대표적인 추락 위험과 방호", table: [["위험 위치", "방호 수단의 예"], ["작업발판 가장자리", "안전난간"], ["바닥 개구부", "견고한 덮개 또는 접근 방호"], ["고소 작업", "작업계획 및 적절한 추락방지 시스템"]], explanation: "위험 장소별 방호 원리를 비교한다. 실제 시설의 치수·강도·설치 방법은 현행 산업안전보건기준을 확인한다." },
  { id: "safety-shoring", subject: /^산업안전기사$/, topic: /흙막이|토압|굴착.*붕괴|사면 붕괴/, title: "굴착부 토사 붕괴의 관련 요소", steps: ["지반·지하수", "굴착 깊이와 하중", "토압과 변형", "흙막이·지보공 검토"], explanation: "지반에 작용하는 힘과 주변 조건이 굴착부 안정에 영향을 준다. 실제 흙막이의 설치와 굴착은 지반 조사 및 전문 설계에 근거해야 한다." },
  { id: "safety-system", subject: /^산업안전기사$/, topic: /인간.?기계 시스템|인간공학.*시스템|표시장치|조종장치|양립성/, title: "인간·기계 시스템의 정보 흐름", steps: ["기계 상태", "표시 장치", "인간의 인지·판단", "조작 장치", "기계 상태 변화"], explanation: "표시장치는 정보를 제공하고 조작장치는 사용자의 행동을 기계로 전달한다. 표시와 조작의 관계가 사용자의 기대와 맞도록 고려한다." },
  { id: "safety-info", subject: /^산업안전기사$/, topic: /정보량|정보이론|정보 엔트로피/, title: "동등 확률 사건의 정보량", table: [["가능한 사건 수", "정보량"], ["2", "log₂2 = 1 bit"], ["4", "log₂4 = 2 bit"], ["8", "log₂8 = 3 bit"]], formula: "H = log₂ N (동등 확률)", explanation: "가능한 사건이 같은 확률로 발생하는 경우에 적용한다. 확률이 서로 다르면 엔트로피는 −Σp log₂p로 계산한다." },
  { id: "safety-ventilation", subject: /^산업안전기사$/, topic: /국소배기|환기장치|국소 배기|배기장치/, title: "국소배기의 기본 구성", steps: ["발생원", "후드", "덕트", "공기정화 장치", "송풍기·배출"], explanation: "발생원에서 오염물질을 포집하여 이송하고 적절히 처리한다. 실제 배치·필요 풍량은 물질과 작업 특성을 바탕으로 설계한다." },
  { id: "safety-wire", subject: /^산업안전기사$/, topic: /와이어로프.*장력|줄걸이.*장력|달기.*하중|와이어로프.*안전율/, title: "대칭 2줄 줄걸이의 이상적 장력", table: [["수직 기준 각도 θ", "각 로프 장력"], ["0°", "W/2"], ["30°", "W/(2 cos 30°)"], ["60°", "W"]], formula: "2T cos θ = W", explanation: "정적 평형과 대칭 하중을 가정한 이론 계산이다. 실제 작업은 로프 정격 및 작업계획, 동적 하중, 고정 상태 등을 별도 확인해야 한다." },
  { id: "safety-force", subject: /^산업안전기사$/, topic: /안전율|안전계수|하중과 응력/, title: "재료 강도와 안전율", table: [["기호", "의미"], ["σb", "기준 강도"], ["σa", "허용응력"], ["n", "안전율"]], formula: "n = σb / σa", explanation: "선택한 기준 강도와 허용응력의 관계를 나타내는 단순 식이다. 실제 적용 안전율은 장비·재료별 법령 및 규격을 확인한다." },
  { id: "beauty-hair", subject: /^미용사/, topic: /^(?:모발의 구조|모발 구조|모표피|모피질|모수질)/, title: "모발 단면을 바깥에서 안쪽으로", steps: ["모표피\n겹쳐진 큐티클", "모피질\n모발의 대부분", "모수질\n중심부"], explanation: "모표피는 모발 표면을 이루고 모피질에는 케라틴 섬유와 멜라닌이 있다. 모수질은 중심부에 위치하며 가는 모발에는 없을 수도 있다." },
  { id: "beauty-skin", subject: /^미용사/, topic: /^(?:피부의 구조|피부 구조|표피의 구조|표피층|표피의 층)/, title: "피부의 층과 표피의 구성", table: [["구역", "구성"], ["표피", "각질층 · 과립층 · 유극층 · 기저층"], ["두꺼운 피부", "각질층과 과립층 사이에 투명층"], ["진피", "유두층·망상층"], ["피하 조직", "지방 조직 등"]], explanation: "표피에는 혈관이 없으며 진피에는 혈관과 결합조직이 있다. 투명층은 손바닥과 발바닥의 두꺼운 피부에서 뚜렷하다." },
  { id: "beauty-emulsion", subject: /^미용사/, topic: /^(?:유화|유화제|유화형|유화의 원리|화장품의 유화)/, title: "수중유형과 유중수형", table: [["형태", "분산된 방울", "연속상"], ["O/W", "기름", "물"], ["W/O", "물", "기름"]], explanation: "유화제는 물과 기름의 경계면에 작용하여 분산된 방울이 안정적으로 유지되도록 돕는다." },
  { id: "beauty-dilution", subject: /^미용사/, topic: /^(?:소독액 농도|소독약 농도|희석|소독액 희석|용액의 농도)/, title: "농도 계산의 기본 관계", table: [["기호", "의미"], ["C₁", "원액 농도"], ["V₁", "사용한 원액 부피"], ["C₂", "희석액 농도"], ["V₂", "최종 용액 부피"]], formula: "C₁ × V₁ = C₂ × V₂", explanation: "동일한 농도 단위를 사용하고 용질의 양이 보존되는 단순 희석 계산이다. 실제 소독제는 제품의 사용설명과 적용 대상에 맞는 농도를 따른다." },
  { id: "beauty-nail", subject: /^미용사네일$/, topic: /^(?:네일의 구조|손톱의 구조|손톱 구조|네일 구조|네일 매트릭스|조갑의 구조)/, title: "손톱의 구조와 성장", table: [["구조", "특징"], ["조모", "손톱판이 생성되는 부위"], ["조판", "단단한 케라틴으로 구성"], ["조상", "조판 아래에 위치"], ["자유연", "손가락 끝을 넘어 나온 부분"]], explanation: "손톱판은 조모에서 성장한다. 자유연은 손톱 끝 부분이며 손톱판 아래에 조상이 있다." },
  { id: "beauty-disinfection", subject: /^미용사/, topic: /^(?:소독과 멸균|소독·멸균|소독의 정의|멸균의 정의|멸균과 소독)/, title: "세척·소독·멸균의 차이", table: [["개념", "목적"], ["세척", "오염물을 물리적으로 제거"], ["소독", "많은 병원성 미생물을 비활성화"], ["멸균", "세균 아포를 포함한 모든 형태의 미생물 제거 또는 사멸"]], explanation: "소독과 멸균의 적용 범위는 서로 다르다. 기구의 재질, 오염 정도 및 실제 위생 기준에 맞는 방법을 사용한다." },
  { id: "beauty-infant-mortality", subject: /^미용사/, topic: /영아사망률|영아 사망률/, title: "출생아 1,000명당 영아사망률", table: [["항목", "예시"], ["연간 출생아 수", "10,000명"], ["해당 연도 생후 1년 미만 사망자", "20명"], ["영아사망률", "2.0‰"]], formula: "20 ÷ 10,000 × 1,000 = 2.0", explanation: "국가데이터처 사망원인통계는 해당 연도 0세 사망자 수를 해당 연도 출생아 수로 나누어 천분비로 표시한다. 과거 기출에서 계수가 다르게 제시되었을 때는 당시 문제의 분자와 분모를 구분한다." },
  { id: "beauty-perm", subject: /^미용사일반$/, topic: /퍼머넌트 웨이브|퍼머의 원리|펌의 원리|환원제|산화제|시스틴 결합|이황화 결합/, title: "퍼머넌트의 화학적 원리", steps: ["환원\n이황화 결합의 일부 절단", "형태 변화\n로드 등으로 모발 형태 형성", "산화·중화\n결합 재형성"], explanation: "환원과 산화 과정에서 모발의 이황화 결합이 변화한다. 제품별 사용 방법 및 모발 상태에 따라 처리 방법이 달라진다." },
  { id: "beauty-skin-functions", subject: /^미용사/, topic: /피부의 기능|피부 기능|피부의 역할/, title: "피부 기능과 관련 구조", table: [["기능", "관련 구조·작용"], ["보호", "각질층과 피부 장벽"], ["감각", "감각 수용기"], ["체온 조절", "땀 분비와 피부 혈관"], ["색소 방어", "멜라닌"]], explanation: "피부의 여러 구조는 보호, 감각, 체온 조절 등 다양한 기능에 관여한다." },
  { id: "beauty-nail-shape", subject: /^미용사네일$/, topic: /네일.*(?:형태|모양|쉐입)|손톱.*(?:형태|모양)/, title: "대표적인 네일 쉐입 비교", table: [["형태", "끝 모양"], ["스퀘어", "평평한 끝과 각진 모서리"], ["라운드", "둥근 끝"], ["오벌", "타원형 끝"], ["스퀘어 오프", "평평한 끝과 완만한 모서리"]], explanation: "자연 손톱을 정리할 때는 측면과 자유연의 윤곽에 따라 형태를 구분한다." },
  { id: "beauty-massage", subject: /^미용사피부$/, topic: /매뉴얼 테크닉 기본동작|마사지 기본동작/, title: "매뉴얼 테크닉의 동작 비교", table: [["기법", "동작"], ["에플로라지", "가볍게 쓰다듬기"], ["페트리사지", "주무르기"], ["프릭션", "문지르기"], ["타포트먼트", "두드리기"], ["바이브레이션", "떨기·진동"]], explanation: "기법의 이름과 손동작의 특징을 연결해서 암기한다." },
  { id: "beauty-nail-polish", subject: /^미용사네일$/, topic: /베이스코트|베이스 코트|폴리시 도포|컬러링|매니큐어 과정/, title: "네일 컬러링의 층", steps: ["자연 손톱", "베이스 코트", "컬러 폴리시", "탑 코트"], explanation: "베이스 코트는 바탕을 정돈하고 컬러링 후 탑 코트는 표면을 보호하고 마무리한다. 사용 제품의 지침에 따른다." },
  { id: "beauty-law-penalties", subject: /^미용사/, topic: /과태료|행정처분|벌칙/, title: "미용업 관련 제재의 구분", table: [["구분", "성격"], ["면허 처분", "개인 면허의 취소·정지"], ["영업 처분", "영업정지·시설 사용중지·폐쇄"], ["벌금", "형사벌"], ["과태료", "행정질서벌"]], explanation: "과거 기출에는 변경된 처분 기준이 포함되어 있으므로 출제 당시의 정답과 현행 법령을 비교한다." },
  { id: "memory", subject: /^컴퓨터활용능력/, topic: /^(?:캐시 메모리|CPU 구성|주기억장치)$/, title: "CPU에서 저장장치까지", steps: ["CPU\n연산·제어", "캐시\n빠른 임시 저장", "RAM\n실행 중인 데이터", "SSD·HDD\n파일 장기 저장"], explanation: "CPU에 가까울수록 빠르고 용량은 작아지는 경향이 있다. 캐시는 자주 사용하는 데이터를 보관해 CPU와 RAM의 속도 차이를 줄인다." },
  { id: "binary", subject: /^컴퓨터활용능력/, topic: /^(?:진법 변환|2진수|십진수)$/, title: "2진수의 자리값", table: [["자리값", "8", "4", "2", "1"], ["2진수", "1", "0", "1", "1"], ["계산", "8", "0", "2", "1"]], highlights: ["8", "2", "1"], formula: "1011₂ = 8 + 2 + 1 = 11₁₀", explanation: "각 비트에 2의 거듭제곱을 곱해 합한다. 8진수는 3비트씩, 16진수는 4비트씩 묶는다." },
  { id: "crypto", subject: /^컴퓨터활용능력/, topic: /^(?:대칭키 암호화|대칭키와 공개키 암호화|공개키 암호화)$/, title: "같은 키와 서로 다른 키", table: [["방식", "암호화", "복호화"], ["대칭키", "공유 키 K", "공유 키 K"], ["공개키", "수신자 공개키", "수신자 개인키"]], highlights: ["공유 키 K", "수신자 개인키"], explanation: "대칭키는 같은 키를 사용해 빠르게 처리한다. 공개키 방식은 별개의 키를 사용하며 공개키를 이용한 암호화와 개인키를 이용한 복호화가 가능하다." },
  { id: "network", subject: /^컴퓨터활용능력/, topic: /^(?:네트워크 토폴로지|통신망의 범위|네트워크 장비|라우터|브리지)$/, title: "장치와 연결 계층", table: [["장치", "판단 기준", "역할"], ["리피터", "신호", "신호 재생"], ["스위치·브리지", "MAC 주소", "프레임 전달"], ["라우터", "IP 주소", "다른 네트워크 연결"]], highlights: ["MAC 주소", "IP 주소"], explanation: "네트워크 장비는 전달할 데이터의 계층과 주소의 종류로 구분하면 시험 선택지를 비교하기 쉽다." },
  { id: "excel-reference", subject: /^컴퓨터활용능력/, topic: /^(?:셀 참조·절대 참조|혼합 참조|상대 참조|절대 참조|셀 참조|참조 방식)$/, title: "수식을 오른쪽 아래로 한 칸 복사", table: [["원래 참조", "이동 후", "고정 위치"], ["A1", "B2", "없음"], ["$A$1", "$A$1", "열과 행"], ["A$1", "B$1", "행"], ["$A1", "$A2", "열"]], highlights: ["$A$1", "B$1", "$A2"], explanation: "$가 붙은 열 또는 행은 수식을 복사해도 움직이지 않는다. 수식이 들어간 셀이 이동한 방향만큼 고정되지 않은 참조가 변한다." },
  { id: "lookup", subject: /^컴퓨터활용능력/, topic: /^(?:VLOOKUP(?: 함수)?|HLOOKUP(?: 함수)?|조회 함수)$/, title: "VLOOKUP으로 코드의 단가 찾기", table: [["A (코드)", "B (품목)", "C (단가)"], ["101", "펜", "800"], ["102", "노트", "1,500"], ["103", "책", "5,000"]], highlights: ["102", "1,500"], formula: "=VLOOKUP(102, A2:C4, 3, FALSE) → 1,500", explanation: "첫 열에서 102를 정확히 찾고 그 행의 세 번째 열을 반환한다. FALSE는 정확한 일치이며 TRUE는 근사 일치이다." },
  { id: "index-match", subject: /^컴퓨터활용능력/, topic: /^(?:INDEX 함수|MATCH 함수|INDEX와 MATCH)$/, title: "MATCH로 위치를 찾고 INDEX로 값을 읽기", table: [["위치", "A (이름)", "B (점수)"], ["1", "가영", "70"], ["2", "나영", "85"], ["3", "다영", "90"]], highlights: ["나영", "85"], formula: '=INDEX(B2:B4,MATCH("나영",A2:A4,0)) → 85', explanation: "MATCH가 나영의 상대 위치 2를 반환한다. INDEX는 B2:B4의 두 번째 값을 읽는다." },
  { id: "string", subject: /^컴퓨터활용능력/, topic: /^(?:LEFT 함수|RIGHT 함수|MID 함수|문자열 추출 함수)$/, title: "문자열을 위치로 잘라 내기", table: [["위치", "1", "2", "3", "4", "5", "6"], ["문자", "A", "B", "C", "1", "2", "3"]], highlights: ["C", "1"], formula: '=MID("ABC123",3,2) → "C1"', explanation: "LEFT는 왼쪽부터, RIGHT는 오른쪽부터, MID는 시작 위치와 문자 수를 지정해 문자를 추출한다." },
  { id: "round", subject: /^컴퓨터활용능력/, topic: /^(?:ROUND 함수|ROUNDUP 함수|ROUNDDOWN 함수|TRUNC 함수|INT 함수|반올림 함수)$/, title: "소수 처리 함수 비교", table: [["수식", "결과"], ["ROUND(12.67,0)", "13"], ["ROUNDDOWN(12.67,0)", "12"], ["ROUNDUP(12.67,0)", "13"], ["INT(-12.67)", "-13"], ["TRUNC(-12.67)", "-12"]], highlights: ["-13", "-12"], explanation: "INT는 작은 쪽 정수로 내리며 TRUNC는 소수 자릿수를 버린다. 음수가 포함된 문제에서 두 결과가 다르다." },
  { id: "count", subject: /^컴퓨터활용능력/, topic: /^(?:COUNT 함수|COUNTA 함수|COUNTBLANK 함수|AVERAGE 함수)$/, title: "숫자·문자·빈 셀을 구분하기", table: [["A1", "A2", "A3", "A4"], ["10", "합격", "", "30"]], highlights: ["10", "30"], formula: "COUNT(A1:A4)=2 · COUNTA(A1:A4)=3 · AVERAGE(A1:A4)=20", explanation: "COUNT는 숫자 셀, COUNTA는 비어 있지 않은 셀을 센다. AVERAGE는 범위의 빈 셀과 텍스트를 제외한 숫자의 평균을 반환한다." },
  { id: "if", subject: /^컴퓨터활용능력/, topic: /^(?:IF(?: 함수| 함수 조건식)?|IF 함수 조건식|조건 함수)$/, title: "IF의 조건에 따른 결과", table: [["A (점수)", "조건 A2≥60", "B (결과)"], ["75", "참", "합격"], ["45", "거짓", "불합격"]], highlights: ["합격", "불합격"], formula: '=IF(A2>=60,"합격","불합격")', explanation: "첫 번째 인수는 조건, 두 번째는 참일 때의 값, 세 번째는 거짓일 때의 값이다." },
  { id: "countif", subject: /^컴퓨터활용능력/, topic: /^(?:COUNTIF(?: 함수)?|SUMIF(?: 함수)?|조건부 집계|SUMIFS(?: 함수)?|COUNTIFS(?: 함수)?)$/, title: "조건에 맞는 셀만 세거나 더하기", table: [["A (품목)", "B (수량)"], ["펜", "3"], ["책", "2"], ["펜", "5"]], highlights: ["펜", "3", "5"], formula: '=COUNTIF(A2:A4,"펜") → 2  /  =SUMIF(A2:A4,"펜",B2:B4) → 8', explanation: "COUNTIF는 해당 조건을 만족하는 셀의 개수, SUMIF는 해당 행의 지정된 수치를 더한다." },
  { id: "filter", subject: /^컴퓨터활용능력/, topic: /^(?:고급 필터|고급 필터 조건식|고급 필터 조건 범위)$/, title: "고급 필터의 AND와 OR", table: [["이름", "점수", "조건 의미"], ["김*", ">=80", "김으로 시작 AND 80 이상"], ["이*", "", "또는 이로 시작"]], highlights: ["AND", "OR"], explanation: "같은 조건 행에 넣은 조건은 AND로 결합된다. 서로 다른 조건 행은 OR로 결합된다." },
  { id: "pivot", subject: /^컴퓨터활용능력/, topic: /^(?:피벗 테이블|피벗테이블|부분합)$/, title: "행·열·값으로 데이터 요약", table: [["지역", "서울", "부산", "총합"], ["2025", "10", "5", "15"], ["2026", "12", "7", "19"], ["총합", "22", "12", "34"]], highlights: ["총합", "34"], explanation: "행에는 연도, 열에는 지역, 값에는 판매량 합계를 넣은 예이다. 피벗 테이블은 원본 값 자체를 바꾸지 않고 데이터를 집계한다." },
  { id: "conditional-format", subject: /^컴퓨터활용능력/, topic: /^(?:조건부 서식|조건부서식|데이터 막대)$/, title: "값은 그대로 두고 표시만 변경", table: [["이름", "점수"], ["가영", "75"], ["나영", "95"], ["다영", "82"]], highlights: ["95"], formula: "조건부 서식: 셀 값 ≥ 90", explanation: "조건에 맞는 나영의 점수 셀만 강조된다. 표시 서식이 변경되어도 실제 셀 값은 95로 유지된다." },
  { id: "bars", subject: /^컴퓨터활용능력/, topic: /^(?:막대·세로 막대 차트|차트 원본 데이터|차트 유형|차트 목적·종류 선택|차트 계열)$/, title: "막대형 차트로 항목별 크기 비교", bars: [{ label: "서울", value: 35 }, { label: "부산", value: 24 }, { label: "대전", value: 18 }], explanation: "가로 막대형 차트는 항목별 수치를 길이로 비교한다. 계열은 함께 그려지는 값의 묶음이고 범주는 비교 항목이다. 비율 관계는 원형, 시간에 따른 추세는 꺾은선형이 적합할 수 있다." },
  { id: "macro", subject: /^컴퓨터활용능력/, topic: /^(?:매크로 기록|매크로 실행|매크로 기록과 이름|매크로)$/, title: "기록한 작업을 다시 실행하는 과정", steps: ["기록 시작", "셀 선택·서식 지정", "기록 중지", "매크로 실행"], explanation: "절대 참조 방식은 기록 당시 주소를 대상으로 하고 상대 참조 방식은 실행 시작 셀에 대한 상대적 위치를 이용한다." },
  { id: "database-key", subject: /^컴퓨터활용능력/, topic: /^(?:참조 무결성|기본 키와 후보 키|테이블 관계|관계형 모델)$/, title: "기본 키와 외래 키 연결", table: [["고객 테이블 (기본 키)", "주문 테이블 (외래 키)", "관계"], ["고객ID 101", "주문 1·주문 2 (고객ID 101)", "1 : N"], ["고객ID 102", "주문 3 (고객ID 102)", "고객 한 명의 주문"]], highlights: ["고객ID 101", "1 : N"], explanation: "고객 테이블의 기본 키는 유일하다. 주문 테이블의 외래 키는 같은 고객을 여러 번 참조할 수 있지만 존재하지 않는 고객 키를 참조할 수 없다." },
  { id: "sql", subject: /^컴퓨터활용능력/, topic: /^(?:SQL 조건식|SQL SELECT|SELECT(?: 문| 쿼리)?|SQL DISTINCT|쿼리 작성)$/, title: "SELECT가 데이터를 추출하는 순서", steps: ["FROM\n원본 테이블", "WHERE\n조건으로 행 선택", "SELECT\n열 선택·집계", "ORDER BY\n결과 정렬"], formula: "SELECT 이름 FROM 학생 WHERE 점수 >= 80 ORDER BY 이름;", explanation: "학생 테이블에서 점수가 80 이상인 행만 남기고 이름을 선택해 이름 순으로 정렬한다." },
  { id: "access", subject: /^컴퓨터활용능력/, topic: /^(?:Access 개체|폼 작성|보고서 작성|쿼리 작성)$/, title: "Access의 주요 개체", steps: ["테이블\n자료 저장", "쿼리\n검색·계산", "폼\n입력·편집", "보고서\n정리·출력"], explanation: "폼과 보고서는 테이블이나 쿼리를 레코드 원본으로 이용한다. 매크로나 VBA는 반복 작업을 자동화한다." },
  { id: "access-mask", subject: /^컴퓨터활용능력/, topic: /^(?:입력 마스크|입력마스크)$/, title: "입력 마스크의 필수·선택 자리", table: [["기호", "입력 종류", "필수 여부"], ["0", "숫자", "필수"], ["9", "숫자 또는 공백", "선택"], ["L", "문자", "필수"], ["?", "문자", "선택"]], highlights: ["필수"], formula: "000-0000 → 123-4567", explanation: "입력 마스크는 입력 형식과 허용되는 자릿수를 제어한다. 표시 형식은 저장된 데이터를 어떻게 보여 줄지 결정한다." },
  { id: "admin-act", subject: /행정법/, topic: /^(?:행정행위의 효력|공정력|존속력|행정행위의 하자|취소와 철회|취소·철회)/, title: "행정행위의 하자와 사후 처리", table: [["구분", "발생 시점", "핵심"], ["무효", "행위 성립 때", "중대·명백한 하자, 처음부터 효력 없음"], ["취소", "행위 성립 때", "하자 있는 행위의 효력 제거"], ["철회", "행위 성립 이후", "적법한 행위의 장래 효력 제거"]], explanation: "취소와 철회는 원인이 행위 성립 전후 어디에 있는지 구별한다. 개별 법령에 따른 예외와 효력 범위도 함께 확인한다." },
  { id: "admin-procedure", subject: /행정법/, topic: /^(?:행정절차|사전통지|의견청취|청문|이유제시)/, title: "처분 전 의견을 듣고 이유를 제시하는 과정", steps: ["처분의 사전통지", "의견제출·청문 등", "처분 결정", "처분 이유 제시"], explanation: "불이익 처분의 대상자가 방어할 기회를 갖도록 사전통지와 의견청취를 실시한다. 법령상 예외, 청문이 필요한 경우 및 이유제시의 예외를 함께 구별한다." },
  { id: "admin-remedy", subject: /행정법/, topic: /^(?:행정심판|행정소송|취소소송|행정쟁송)/, title: "처분을 다투는 두 절차", table: [["구분", "행정심판", "행정소송"], ["심리 기관", "행정심판위원회 등", "법원"], ["판단 대상", "위법·부당", "위법성 중심"], ["결과", "재결", "판결"]], explanation: "처분을 다투는 행정심판과 행정소송은 심리 기관 및 판단 방식이 다르다. 예외적으로 심판을 먼저 거쳐야 하는 경우와 각각의 제기 기간을 확인한다." },
  { id: "admin-compensation", subject: /행정법/, topic: /^(?:국가배상|손실보상|국가배상의 성립)/, title: "손해의 원인에 따른 구제", table: [["구분", "국가배상", "손실보상"], ["원인", "위법한 공무 수행 등", "적법한 공권력 행사"], ["핵심", "손해의 전보", "특별한 희생에 대한 보상"]], explanation: "국가배상에서 위법한 행위와 손해의 관계를 검토하고, 손실보상에서는 적법한 공권력 행사로 발생한 특별한 희생인지 검토한다." },
  { id: "policy", subject: /행정학/, topic: /^(?:정책과정|정책의제|정책 결정|정책집행|정책 평가)/, title: "정책 과정의 흐름", steps: ["의제 설정", "정책 결정", "정책 집행", "정책 평가", "환류"], explanation: "정책 평가에서 확인한 성과와 문제점은 다음 의제 설정·결정에 반영된다. 실제 과정은 순환하거나 중첩될 수 있다." },
  { id: "organization", subject: /행정학/, topic: /^(?:조직구조|매트릭스구조|기능구조|사업구조)/, title: "조직 구조의 비교", table: [["구조", "부서 구분", "특징"], ["기능 구조", "전문 기능", "전문화·규모의 경제"], ["사업 구조", "제품·사업·지역", "단위별 책임성"], ["매트릭스 구조", "기능과 사업", "이중 명령 체계"]], explanation: "부서의 편성 기준이 무엇이며 한 구성원에게 둘 이상의 책임 관계가 생기는지를 비교한다." },
  { id: "budget", subject: /행정학/, topic: /^(?:예산제도|품목별 예산|성과주의 예산|영기준예산|계획예산)/, title: "예산 제도의 관점", table: [["제도", "중점"], ["품목별", "무엇에 얼마를 지출하는가"], ["성과주의", "무엇을 얼마나 달성하는가"], ["계획예산", "목표와 사업·비용의 연계"], ["영기준", "사업의 필요성을 원점에서 심사"]], explanation: "각 제도의 핵심 질문을 구분하면 장점과 관리상 한계가 연결된다." },
  { id: "crime", subject: /형법/, topic: /^(?:범죄의 성립|구성요건|위법성|책임론|책임의 본질)/, title: "범죄 성립의 세 단계", steps: ["구성요건 해당성", "위법성", "책임"], explanation: "범죄 성립 여부는 구성요건에 해당하는지, 위법성 조각 사유가 없는지, 행위자에게 책임을 물을 수 있는지 순서대로 검토한다." },
  { id: "criminal-process", subject: /형사소송법/, topic: /^(?:형사소송의 구조|형사절차|수사절차|공소 제기|공판절차)/, title: "형사절차의 기본 흐름", steps: ["수사", "공소 제기", "공판·증거조사", "판결", "상소·확정"], explanation: "수사 단계의 피의자와 공소 제기 후의 피고인을 구별한다. 각 단계의 권리와 법원의 심사 절차가 달라진다." },
  { id: "evidence", subject: /형사소송법/, topic: /^(?:증거능력|증명력|자백의 보강법칙|전문법칙)/, title: "증거의 자격과 평가", steps: ["증거 제출", "증거능력 검토", "증거조사", "증명력 평가"], explanation: "증거능력은 증거로 사용할 수 있는 법적 자격이고 증명력은 사실 인정에 기여하는 정도다. 자백 보강법칙과 전문법칙 등 별도의 제한도 적용될 수 있다." },
  { id: "welfare", subject: /사회복지/, topic: /^(?:사회보장제도|사회보험|공공부조|사회서비스)/, title: "사회보장의 세 유형", table: [["제도", "주요 특징", "예시"], ["사회보험", "보험료·위험 분산", "국민연금"], ["공공부조", "국가·지자체의 최저생활 보장", "국민기초생활보장"], ["사회서비스", "돌봄·상담·재활 등 서비스", "장애인 활동지원"]], explanation: "사회보험은 사회적 위험에 보험 방식으로 대응하고, 공공부조는 생활이 어려운 사람을 지원한다. 사회서비스는 삶의 질에 필요한 서비스를 제공한다." },
  { id: "korean", subject: /국어/, topic: /^(?:품사 분류|품사의 분류|품사 체계|문장 성분|문장성분)/, title: "품사와 문장 성분", table: [["문장", "민수가", "책을", "읽는다"], ["품사", "명사+조사", "명사+조사", "동사"], ["문장 성분", "주어", "목적어", "서술어"]], explanation: "품사는 단어를 분류한 것이며 문장 성분은 문장에서 맡는 역할이다. 조사는 앞 단어의 문법적 관계를 나타낸다." },
  { id: "english", subject: /영어/, topic: /^(?:동사의 문형|문장 형식|문장 구조|5형식|수동태)/, title: "능동문과 수동문의 구조", table: [["구조", "주어", "동사", "목적어·그 외"], ["능동", "The chef", "cooks", "the meal"], ["수동", "The meal", "is cooked", "by the chef"]], highlights: ["is cooked"], explanation: "수동태는 능동문의 목적어를 주어로 만들고 be + 과거분사 구조를 사용한다. 시제에 따라 be 동사의 형태가 달라진다." },
  { id: "ohm", subject: /전기|전자|물리|회로/, topic: /^(?:옴의 법칙|직렬회로|병렬회로|저항의 직렬|저항의 병렬)/, title: "직렬과 병렬 저항의 비교", table: [["구분", "직렬 연결", "병렬 연결"], ["전류", "모든 저항에 동일", "분기별로 달라짐"], ["전압", "저항별로 분배", "모든 분기에 동일"], ["합성저항", "R₁ + R₂", "1 / (1/R₁ + 1/R₂)"]], formula: "V = I × R", explanation: "직렬에서는 전류가 일정하고 병렬에서는 분기 양단의 전압이 일정하다. 합성저항을 구한 다음 옴의 법칙을 적용한다." },
  { id: "mechanics", subject: /역학|기계|토목|건축구조/, topic: /^(?:힘의 평형|정적 평형|지점 반력|지점반력|집중 모멘트와 반력)/, title: "평면 구조물의 평형 조건", steps: ["자유물체도\n하중·지점 표시", "반력 방향 가정", "힘의 평형\nΣFx=0, ΣFy=0", "모멘트 평형\nΣM=0"], explanation: "구조물을 분리해 작용하는 힘과 모멘트를 표시한 후 평형식을 적용한다. 계산한 반력이 음수이면 처음 가정한 방향과 반대다." },
  { id: "economics", subject: /경제학|경제/, topic: /^(?:수요와 공급|시장균형|수요·공급|수요의 법칙|공급의 법칙)/, title: "가격과 거래량의 변화", table: [["가격", "수요량", "공급량"], ["2,000원", "30", "10"], ["3,000원", "20", "20"], ["4,000원", "10", "30"]], highlights: ["3,000원", "20"], explanation: "다른 조건이 일정할 때 수요량과 공급량이 같아지는 가격에서 시장이 균형을 이룬다. 이 예에서는 3,000원에서 20개가 거래된다." },
  { id: "stats", subject: /통계|수학|자료해석/, topic: /^(?:산술평균|가중평균|평균·합계|평균의 계산)/, title: "가중평균으로 합계부터 계산하기", table: [["집단", "인원", "평균 점수", "점수 합계"], ["A", "10", "80", "800"], ["B", "30", "60", "1,800"], ["전체", "40", "65", "2,600"]], highlights: ["65", "2,600"], formula: "(10×80 + 30×60) ÷ (10+30) = 65", explanation: "집단별 크기가 서로 다를 때 전체 평균은 집단 평균의 단순 평균이 아니라 집단별 합계를 합쳐 전체 인원으로 나눈 값이다." },
];

export function diagramFor(stem: string, topic: string) {
  return diagrams.find(diagram => diagram.subject.test(stem) && diagram.topic.test(topic));
}

function ElectricCircuit({ kind }: { kind: NonNullable<Diagram["circuit"]> }) {
  const resistor = (x: number, y: number, label: string) => <g><rect x={x} y={y - 10} width="50" height="20" fill="#fff" /><text x={x + 25} y={y - 18}>{label}</text></g>;
  return <svg className={styles.circuit} viewBox="0 0 420 178" role="img" aria-label="이상적인 전기 회로 학습 도식">
    <g stroke="#254768" strokeWidth="2.5" fill="none" strokeLinejoin="round" strokeLinecap="round">
      {kind === "electrolysis" && <>
        <path d="M105 68V147H315V68" fill="#e6f5f8"/>
        <path d="M105 91H315" stroke="#43a4ac" strokeDasharray="4 4"/>
        <path d="M144 105V40H191M229 40H276V105"/>
        <rect x="191" y="24" width="38" height="32" fill="#fff"/>
        <text x="210" y="17">직류 전원</text>
        <text x="198" y="41">+</text><text x="222" y="41">−</text>
        <rect x="133" y="78" width="22" height="50" fill="#d88c4b"/>
        <rect x="265" y="78" width="22" height="50" fill="#b7c8cf"/>
        <path d="M164 109H245m-8-5 8 5-8 5" stroke="#aa6330"/>
        <text x="206" y="99">금속 양이온</text>
        <text x="144" y="157">양극 · 산화</text><text x="276" y="157">음극 · 환원</text>
        <text x="210" y="137">전해액</text>
      </>}
      {kind === "splitPhase" && <>
        <path d="M63 28H340V45M340 69V111M340 135V150H63V134M63 110V70M63 46V28M63 90H190M216 90H340"/>
        <rect x="145" y="20" width="42" height="16" fill="#fff"/><rect x="145" y="142" width="42" height="16" fill="#fff"/>
        <text x="166" y="12">Rₐ</text><text x="166" y="169">Rᵦ</text>
        <path d="M189 90L207 79" stroke="#a35730"/>
        <circle cx="190" cy="90" r="3" fill="#fff"/><circle cx="216" cy="90" r="3" fill="#fff"/>
        {[58,122].map(y=><g key={y}><circle cx="63" cy={y} r="12" fill="#fff"/><path d={`M55 ${y}q4-8 8 0t8 0`}/></g>)}
        <rect x="329" y="45" width="22" height="24" fill="#fff"/><rect x="329" y="111" width="22" height="24" fill="#fff"/>
        <text x="340" y="16">A</text><text x="340" y="164">B</text><text x="375" y="57">R₁</text><text x="375" y="123">R₂</text>
        <text x="199" y="70">N 단선</text><text x="38" y="58">V/2</text><text x="38" y="122">V/2</text>
      </>}
      {kind === "coax" && <>
        <circle cx="150" cy="88" r="70" fill="#d8e0e7"/><circle cx="150" cy="88" r="59" fill="#fff3d6"/><circle cx="150" cy="88" r="23" fill="#d6a15d"/>
        {[0,60,120,180,240,300].map(angle=><g key={angle} transform={`rotate(${angle} 150 88)`}><path d="M175 88H205m-7-5 7 5-7 5" stroke="#ad6330"/></g>)}
        <path d="M150 88H173M150 88V29" strokeDasharray="3 4"/>
        <text x="162" y="78">a</text><text x="139" y="41">b</text>
        <path d="M218 63H258M212 101H258M140 111L95 145H258"/>
        <text x="316" y="63">외도체</text><text x="316" y="101">유전체 ε</text><text x="316" y="145">내도체</text>
      </>}
      {kind === "powerline" && <>
        <path d="M35 40H165M255 40H385M35 140H385M100 40V77M100 108V140M320 40V77M320 108V140"/>
        <rect x="165" y="29" width="90" height="22" fill="#fff"/><rect x="89" y="77" width="22" height="31" fill="#fff"/><rect x="309" y="77" width="22" height="31" fill="#fff"/>
        <text x="210" y="19">Z</text><text x="70" y="92">Y/2</text><text x="350" y="92">Y/2</text><text x="44" y="87">Vₛ</text><text x="376" y="87">Vᵣ</text>
        {[100,320].flatMap(x=>[40,140].map(y=><circle key={x+":"+y} cx={x} cy={y} r="3" fill="#254768"/>))}
      </>}
      {kind === "feedback" && <>
        <path d="M27 54H93M127 54H170M252 54H390M350 54V134H247M165 134H110V71"/>
        <circle cx="110" cy="54" r="17" fill="#fff"/><rect x="170" y="34" width="82" height="40" rx="5" fill="#fff"/><rect x="165" y="114" width="82" height="40" rx="5" fill="#fff"/>
        <path d="M84 49l9 5-9 5M161 49l9 5-9 5M381 49l9 5-9 5M256 129l-9 5 9 5M115 80l-5-9-5 9" fill="#254768"/>
        <circle cx="350" cy="54" r="4" fill="#254768"/><text x="44" y="35">R(s)</text><text x="378" y="35">C(s)</text><text x="95" y="35">+</text><text x="94" y="81">−</text><text x="211" y="54">G(s)</text><text x="206" y="134">H(s)</text>
      </>}
      {kind === "sequence" && <>
        <path d="M45 45H87M141 45H160M214 45H233M287 45H305M359 45H380V130H45V102M45 72V45"/>
        <circle cx="45" cy="87" r="15" fill="#fff"/><path d="M35 87q5-10 10 0t10 0"/>
        {[[87,"Z₁"],[160,"Z₂"],[233,"Z₀"],[305,"3Zf"]].map(([x,label])=><g key={x}><rect x={Number(x)} y="33" width="54" height="24" fill="#fff"/><text x={Number(x)+27} y="20">{label}</text></g>)}
        <text x="45" y="157">Eₐ</text><text x="210" y="157">I₁ = I₂ = I₀</text>
      </>}
      {kind === "resistors" && <>
        <path d="M30 42H180V130H30V42M240 42H390V130H240V42M240 86H390" />
        {resistor(42,42,"R₁")}{resistor(116,42,"R₂")}
        {resistor(290,42,"R₁")}{resistor(290,86,"R₂")}
        <circle cx="30" cy="86" r="14" fill="#f5f8fc"/><circle cx="240" cy="108" r="14" fill="#f5f8fc"/>
        <path d="M24 86h12M30 80v12M234 108h12M240 102v12"/>
        <text x="105" y="156">직렬</text><text x="315" y="156">병렬</text>
      </>}
      {kind === "capacitors" && <>
        <path d="M30 62H65M76 62H128M139 62H185M65 47V77M76 47V77M128 47V77M139 47V77M240 62H305M316 62H390M240 115H305M316 115H390M305 47V77M316 47V77M305 100V130M316 100V130M240 62V115M390 62V115"/>
        <text x="70" y="38">C₁</text><text x="134" y="38">C₂</text>
        <text x="310" y="38">C₁</text><text x="310" y="92">C₂</text>
        <text x="108" y="150">직렬</text><text x="315" y="150">병렬</text>
      </>}
      {kind === "bridge" && <>
        <path d="M126 28H320V150H126M126 28V150M254 28V150M126 89H175M205 89H254"/>
        <path d="M320 62V113" stroke="#f5f8fc" strokeWidth="6"/><circle cx="320" cy="88" r="16" fill="#f5f8fc"/><path d="M314 88H326M320 82V94"/>
        {[[126,52],[126,126],[254,52],[254,126]].map(([x,y])=><rect key={x+":"+y} x={x-10} y={y-20} width="20" height="40" fill="#fff"/>)}
        <circle cx="190" cy="89" r="15" fill="#fff"/>
        <text x="190" y="89">G</text><text x="148" y="52">R₁</text><text x="148" y="126">R₂</text><text x="276" y="52">R₃</text><text x="276" y="126">R₄</text>
        <text x="190" y="169">평형일 때 Iᴳ = 0</text>
      </>}
      {kind === "rlc" && <>
        <path d="M50 45H102M152 45H180M180 45q6-22 12 0t12 0t12 0t12 0t12 0t12 0H280M280 32v26M293 32v26M293 45H365V132H50V102M50 72V45"/>
        {resistor(102,45,"R")}
        <text x="216" y="22">L</text><text x="286" y="22">C</text>
        <circle cx="50" cy="87" r="15"/><path d="M40 87q5-10 10 0t10 0"/>
        <text x="210" y="157">직렬 연결 · 같은 전류 I</text>
      </>}
      {kind === "transformer" && <>
        <path d="M50 43H156M50 130H156M156 43q25 6 0 12t0 12t0 12t0 12t0 12t0 12t0 12M264 43H370M264 130H370M264 43q-25 6 0 12t0 12t0 12t0 12t0 12t0 12t0 12M202 38V135M218 38V135"/>
        {[43,130].map(y=><g key={y}><circle cx="50" cy={y} r="4" fill="#fff"/><circle cx="370" cy={y} r="4" fill="#fff"/></g>)}
        <text x="106" y="25">1차 N₁</text><text x="314" y="25">2차 N₂</text><text x="210" y="157">자기 결합</text>
      </>}
      {kind === "threePhase" && <>
        <path d="M105 84V30M105 84L46 137M105 84L164 137M315 30L256 137H374ZM315 30L374 137"/>
        {[[105,56,90],[75,110,-42],[135,110,42],[285,84,-61],[345,84,61],[315,137,0]].map(([x,y,angle])=><rect key={x+":"+y} x={x-17} y={y-7} width="34" height="14" fill="#fff" transform={`rotate(${angle} ${x} ${y})`}/>)}
        <circle cx="105" cy="84" r="4" fill="#254768"/>
        <text x="105" y="21">L1</text><text x="43" y="154">L2</text><text x="167" y="154">L3</text>
        <text x="315" y="21">L1</text><text x="253" y="154">L2</text><text x="377" y="154">L3</text>
        <text x="105" y="173">Y</text><text x="315" y="173">Δ</text>
        <text x="127" y="84">N</text>
      </>}
      {kind === "rectifier" && <>
        <path d="M65 42H185M208 42H340V78M340 128V142H65V107M65 77V42"/>
        <path d="M185 30L205 42L185 54Z" fill="#fff"/><path d="M208 30V54"/>
        <rect x="329" y="78" width="22" height="50" fill="#fff"/>
        <circle cx="65" cy="92" r="15"/><path d="M55 92q5-10 10 0t10 0"/>
        <text x="197" y="20">D</text><text x="371" y="105">Rₗ</text><text x="65" y="165">교류</text><text x="303" y="165">맥동 출력</text>
      </>}
    </g>
  </svg>;
}

export function ConceptDiagram({ diagram }: { diagram: Diagram }) {
  return <figure className={styles.visual}>
    <figcaption className={styles.title}>{diagram.title}</figcaption>
    {diagram.circuit && <ElectricCircuit kind={diagram.circuit} />}
    {diagram.steps && <div className={styles.flow}>{diagram.steps.map((step, index) => <div className={styles.flowItem} key={step}>{index > 0 && <span aria-hidden="true" className={styles.arrow}>→</span>}<div className={styles.node}>{step.split("\n").map((line, i) => i === 0 ? <strong key={i}>{line}</strong> : <small key={i}>{line}</small>)}</div></div>)}</div>}
    {diagram.table && <div className={styles.tableScroll}><table className={styles.exampleTable}><thead><tr>{diagram.table[0].map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead><tbody>{diagram.table.slice(1).map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} data-highlight={diagram.highlights?.includes(cell) || undefined}>{cell}</td>)}</tr>)}</tbody></table></div>}
    {diagram.bars && <div className={styles.barChart} aria-label="항목별 수치 비교">{diagram.bars.map(item => <div key={item.label} className={styles.barRow}><span>{item.label}</span><div className={styles.barTrack}><div className={styles.bar} style={{width: `${100 * item.value / Math.max(...diagram.bars!.map(bar => bar.value))}%`}} /></div><strong>{item.value}</strong></div>)}</div>}
    {diagram.formula && <div className={styles.formula}>{diagram.formula}</div>}
    <p>{diagram.explanation}</p>
  </figure>;
}

export function SourceFigure({ figure, cdn, citation }: { figure: SourceVisual; cdn: string; citation: ReactNode }) {
  const [failed, setFailed] = useState<string[]>([]);
  return <figure className={styles.visual}>
    <figcaption className={styles.title}>기출 그림으로 이해하기</figcaption>
    <div className={styles.images}>{figure.paths.map(path => {
      const src = path.startsWith("/cbt-images/") ? cdn + path : path;
      return <a key={path} href={src} target="_blank" rel="noopener noreferrer" aria-label={`${figure.topic} 기출 이미지 확대`}>{failed.includes(path) ? <span>원본 이미지 열기 ↗</span> : <img src={src} alt={`${figure.topic} 관련 기출 자료`} loading="lazy" decoding="async" onError={() => setFailed(previous => [...previous, path])} />}</a>;
    })}</div>
    <p>{figure.explanation}</p>
    <div className={styles.citation}>{citation}</div>
  </figure>;
}

type ChapterPoint = { name: string; body: string; count: number };

export function ChapterConceptMap({ stem, subject, title, points, showIllustration, showMap }: {
  stem: string;
  subject?: string;
  title: string;
  points: ChapterPoint[];
  showIllustration: boolean;
  showMap: boolean;
}) {
  const illustration = showIllustration ? chapterIllustration(stem, title, subject) : undefined;
  const [failed, setFailed] = useState<string[]>([]);
  const path = illustration ? illustrationPath(illustration) : undefined;
  const showPicture = illustration && path && !failed.includes(path);
  if (!showPicture && (!showMap || !points.length)) return null;
  const quantitative = /수식|계산|함수|측량|통계|역학|회로|재료|물리|화학|전기|수학/.test(title);
  const comparison = /비교|분류|유형|종류|특징|구조|제도/.test(title);
  return <section className={styles.chapterVisual} aria-label={`${title} 학습 도식`}>
    {showPicture && <figure className={styles.illustration}>
      <img src={path} alt={illustration.alt} loading="lazy" decoding="async" onError={() => setFailed(previous => [...previous, path])} />
      <figcaption><strong>학습 삽화</strong><span>{illustration.alt}</span></figcaption>
    </figure>}
    {showMap && points.length > 0 && <div className={styles.chapterMap} data-layout={quantitative ? "calculation" : comparison ? "comparison" : "concepts"}>
      <div className={styles.mapTitle}><span>{quantitative ? "풀이에 필요한 주요 개념" : comparison ? "비교하며 기억하기" : "단원의 주요 개념"}</span><strong>{title}</strong></div>
      <div className={styles.mapGrid}>{points.map(point => <div key={point.name} className={styles.mapPoint}>
        <div className={styles.pointTitle}><strong>{point.name}</strong>{point.count > 0 && <small>{point.count}문항</small>}</div>
        <p>{point.body}</p>
      </div>)}</div>
    </div>}
  </section>;
}
