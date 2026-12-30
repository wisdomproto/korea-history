// Official law/current classification sources checked 2026-12-31:
// https://dportal.kdca.go.kr/pot/ii/sttyInftnsds/sttyInftnsds.do
// https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1033705077
// https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&efYd=20260714&lsiSeq=288139
// https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032317283
// https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032814353
// Direct reviews of nail technician exam questions. Historic regulatory answers
// are described in context rather than promoted as current rules.
const raw = `
class|법정감염병 분류|감염병 급수는 개정되는 법정 분류이다. 디프테리아·페스트·탄저 등은 제1급, 홍역·성홍열·폴리오·결핵·수두·콜레라·A형간염 등은 제2급으로 출제되며 과거 1~4군 체계와 구분한다. 최신 질병관리청 분류표를 확인한다.
nutrition|영양소 기능|탄수화물과 지방은 에너지 공급, 단백질은 조직 구성, 비타민과 무기질은 생리기능 조절에 중요하다.|비타민과 무기질|탄수화물과 지방
infection|감염성 질환|폴리오·풍진은 바이러스 감염병이고 성매개감염병도 병원체에 의해 전파된다. 당뇨병은 대사질환이다.|당뇨병|풍진
co2|실내 공기 지표|이산화탄소(CO₂)는 사람의 호흡과 환기 상태를 반영하는 실내 공기 지표이다. CO(일산화탄소)는 불완전 연소에서 발생하는 독성 기체이다.|이산화탄소|일산화탄소
healthadm|보건행정 범위|보건행정은 공공성·사회성, 과학성·기술성, 조장성·교육성을 갖는다. 환경위생, 감염병 관리, 모자보건, 보건간호와 기록 관리 등이 주요 분야이다.
immunity|면역의 획득 방식|태반 등을 통한 모체 항체 획득은 자연수동면역, 감염 후 항체 형성은 자연능동면역, 예방접종은 인공능동면역, 항체제제 투여는 인공수동면역이다.|자연수동면역|자연능동면역
immune2|면역세포와 항체|B림프구는 항체를 분비하는 형질세포로 분화하며 체액성 면역에 관여한다. T림프구는 세포성 면역·면역반응 조절에 중요하다. 표피도 면역 조절에 관여한다.|B림프구|T림프구
population|인구 구조 유형|피라미드형은 유소년층이 많고 종형은 출생·사망률이 낮으며 유소년층이 노년층 약 2배이다. 항아리형은 저출생·고령화, 별형은 생산연령층 유입이 많은 도시형이다.|별형|항아리형
environment|환경보건 요인|인구 증가·환경오염·빈곤은 공중보건의 위협 요인이다. 기온·기습·소음 등 물리적 환경과 위생시설 같은 인공 환경을 구별한다.
physical|물리적 소독과 화학적 소독|열탕·건열·증기·고압증기·자외선은 물리적 방법, 크레졸·생석회·포르말린은 화학적 방법이다.|열탕|크레졸
autoclave|고압증기멸균|가압된 포화수증기가 단백질을 변성시키고 포자를 포함한 미생물 제거에 쓰인다. 단순 열탕·저온소독과 구분한다.|고압증기멸균|저온소독
handwash|손 위생|작업 전후 흐르는 물과 비누로 세척하거나 허가된 손 소독제를 사용한다. 피부를 표백제에 담그거나 유해한 기구 소독액을 직접 사용하지 않는다.
peroxide|과산화수소|과산화수소는 산화 작용을 이용하는 소독 성분이다. 전통 이론은 약 3% 용액을 제시하지만 실제 적용은 제품 허가사항을 따른다.
heating|가열의 미생물 제어|가열은 세균 단백질 변성·응고를 일으킨다. 냉각은 주로 증식을 억제하고 여과는 물리적으로 분리한다.|가열|냉각
alcohol|알코올 소독|알코올은 단백질 변성과 막 손상으로 작용한다. 전통적인 소독 농도는 70~80%로 출제되며 오존·과망간산칼륨·과산화수소와 같은 산화형과 구분한다.|단백질 변성|산화 작용
smoking|흡연과 건강|직접흡연과 간접흡연 모두 건강에 해롭다. 구강암·식도암·폐질환 위험을 높이고 말초혈관을 수축시키며 피부 노화에도 악영향을 준다.
acne|여드름과 면포|피지와 각질이 모공을 막은 비염증성 병변은 면포이다. 흰면포는 닫힌 면포, 검은면포는 열린 면포이다. 구진·농포·결절은 염증성 병변이다. 안드로겐은 피지 분비를 촉진한다.|면포|농포
hair|모발의 구조|모표피는 표면을 보호하고 모피질은 모발의 대부분을 차지하며 멜라닌이 많아 색상과 강도를 좌우한다. 모수질은 중심부, 모유두는 성장 관련 조직이다.|모피질|모표피
milia|비립종|비립종은 피부 표면 가까이에 각질이 쌓인 작은 흰색 또는 황백색 낭종이다. 혈관종은 혈관성 병변, 섬유종은 섬유성 조직 병변이다.|비립종|혈관종
vitA|비타민 A와 피부|비타민 A는 상피세포 분화·점막 유지·시각 기능에 중요하다. 결핍 시 피부가 건조해질 수 있다. 레티노이드는 비타민 A 계열, 레티놀은 그 한 형태이다.|비타민 A|비타민 K
sweat|땀샘과 다한증|소한선(에크린샘)은 손바닥·발바닥에 많고 체온조절에 관여한다. 대한선(아포크린샘)은 사춘기 이후 활성화되어 체취와 관련된다. 다한증은 과도한 발한으로 스트레스에 악화될 수 있다.|소한선|대한선
sebum|피지선 분포|피지선은 진피에 위치해 피지를 분비하며 코 주변 등 얼굴에 발달한다. 손바닥과 발바닥에는 피지선이 없다.|손바닥과 발바닥|이마와 코
lawFacility|공중위생 시설·설비|시설·설비 기준과 소독장비 비치 기준은 공중위생관리법령의 적용 대상이다. 2016년 기출은 1차 시설기준 위반 개선명령을 제시하나 처분 기준은 최신 별표를 확인한다.
lawInspector|공중위생감시원|시설·설비 확인, 위생기준 준수 여부, 위생지도·개선명령 이행 확인을 담당한다. 세금 납부 확인은 세무 행정 업무이다.
lawNotice|영업소 게시물|영업신고증, 개설자 면허증, 최종지불요금표 관련 게시 기준과 국가기술자격증을 구별한다. 자격증과 면허증은 서로 다르며 게시 기준은 최신 법령을 확인한다.
lawFine|과태료·이의제기|과태료와 영업정지·폐쇄·형사처벌은 다른 처분이다. 과거 기출은 30일을 제시하지만 질서위반행위규제법 제20조(2026년)는 과태료 통지를 받은 날부터 60일 이내 해당 행정청에 서면으로 이의를 제기하도록 한다.
lawEdu|위생교육|공중위생영업자는 법정 위생교육 대상이며 면허 소지만으로 영업자 교육 대상이 되는 것은 아니다. 공중위생관리법 시행규칙 제23조(2026년)는 교육시간을 3시간으로 정하며 교육 실시 결과는 1개월 안에 관할 기관에 통보하고 교육기록은 2년 이상 보관한다.|3시간|8시간
lawLicense|미용사 면허|관련 학과 졸업·인정 교육과정 이수·국가기술자격 취득 등의 면허 취득 요건이 있다. 국가기술자격과 관할 기관의 면허 발급은 별도이다. 공중위생관리법 제6조(2026년)의 고등학교·고등기술학교 등 해당 교육과정은 1년 이상 이수해야 하므로 6개월은 요건에 미달한다.|1년 이상|6개월 이상
lawClose|영업정지와 폐쇄|정지기간 중 영업은 중한 행정처분 사유이다. 2016년 기출에서는 영업장 폐쇄명령을 제시했다. 처분별 기간과 단계는 최신 법령을 확인한다.
cosLip|립스틱 원료|립스틱은 색소와 왁스·유지 등을 주요 원료로 사용한다. 라놀린은 양모에서 얻는 왁스이며 알란토인은 피부 보호 성분이다. 알코올은 주요 고형 기반 성분으로 보기 어렵다.|왁스|알코올
cosQual|화장품의 기본 요건|안전성·안정성·사용성·유효성이 기본 요건이다. 안정성은 일정 기간 변질이나 분리 없이 품질을 유지하는 성질이다.|안정성|안전성
retinol|기능성 화장품 원료|레티놀은 비타민 A 계열이다. 알부틴·비타민 C·코직산은 미백 관련 원료, 세라마이드는 장벽 지질, 코엔자임 Q10은 항산화 관련 성분이다.|레티놀|알부틴
cosPurpose|화장품의 사용 목적|인체의 청결·미화·매력 증진·용모 변화·피부와 모발의 건강 유지·증진을 위한 제품이다. 질병 치료 목적의 의약품과 구별한다.
perfume|향수의 분류|일반적인 부향률 순서는 퍼퓸, 오 드 퍼퓸, 오 드 투알렛, 오 드 코롱이다. 향의 강도·지속성·확산성을 고려하며 구체적인 수치는 제품에 따라 다르다.|퍼퓸|오 드 코롱
surfactant|계면활성제 구조와 종류|친수성 머리와 소수성 꼬리를 갖는다. 음이온성은 세정, 양이온성은 살균·컨디셔닝, 비이온성은 유화, 양쪽성은 비교적 순한 세정에 이용된다.|비이온성|양이온성
sun|자외선 차단제|SPF는 주로 UV-B 홍반 방어 지표이며 차단제 사용 피부와 미사용 피부의 최소홍반량 비율이다. 시간 단위가 아니다. 충분히 도포 후 덧바르며 UV-A 방어는 별도 지표로 확인한다.|UV-B|UV-C
`.trim();
const nail = `
mani|매니큐어의 어원과 정의|매니큐어는 라틴어 Manus(손)와 Cura(관리)에서 유래하며 손톱 모양, 큐티클 관리, 마사지, 컬러링 등 손과 손톱의 관리를 뜻한다. 페디큐어는 발과 발톱 관리이다.|매니큐어|페디큐어
history|세계 네일미용 역사|고대 이집트에서는 헤나로 손톱을 물들이고 신분을 색으로 표시했다. 중국에도 홍화·연지 등을 활용한 조홍 풍습이 있었다. 그리스·로마는 매니큐어 어원, 인도는 손톱 뿌리 색소 장식 전승과 관련된다. 세부 연도·풍습은 시험 자료별 서술 차이에 주의한다.
vent|네일 작업장 환기와 안전|화학 증기와 파일링 분진을 줄이기 위해 국소 배기와 신선한 공기 유입을 확보한다. 커튼 등 오염 가능 부위를 주기적으로 관리하며 용기는 밀폐한다. 작업공간에서 음식·흡연을 피한다.
keratin|손발톱의 구성과 기능|네일 플레이트는 죽은 각질세포로 구성된 케라틴 단백질판으로 혈관·신경이 없다. 손발톱은 손끝 보호, 미세 조작, 방어 및 미적 기능을 하며 분비 기관은 아니다.|케라틴|콜라겐
maniseq|기본 매니큐어 작업 순서|손 위생 → 기존 폴리시 제거 → 프리에지 모양 정리 → 큐티클 관리 → 색상 도포 및 마무리의 순서를 기본으로 한다. 습식 관리에는 손 담그기와 보습·마사지 단계도 포함된다.|폴리시 제거|컬러 도포
handmuscle|손 근육의 역할|외전근은 손가락을 벌리고 내전근은 모으며 대립근은 맞섬 동작을 한다. 굴근은 손목·손가락을 굽힌다. 회내근은 전완 회전에 관여한다.|외전근|내전근
toolsHyg|네일 도구 위생|비다공성 기구는 세척 후 재질에 맞는 소독·멸균 절차를 거친다. 다공성 파일·우드스틱과 타월은 재질에 따라 일회용 또는 세탁·교체한다. 자외선은 직접 조사되는 면에 작용한다. 고객마다 위생 처리한다.
customer|고객 상담과 관리|고객의 손발 상태·선호·요구사항·시술 이력·예약을 확인하고 경청한다. 불만 원인을 파악해 해결방안을 제시하며 불필요한 금융·가족·학력 정보를 요구하지 않는다.
onychophagy|교조증과 손톱 이상|교조증은 손톱을 물어뜯는 습관, 조갑비대증은 손톱이 과도하게 두꺼워지는 상태, 조갑위축증은 위축, 조갑내생증은 손발톱이 살로 파고드는 상태이다.|교조증|조갑비대증
healthy|건강한 손톱|건강한 손톱은 매끄럽고 반투명한 연분홍빛이며 네일 베드에 붙고 탄력과 강도를 갖는다. 루눌라 크기만으로 건강을 판단하지 않는다. 시험에는 수분 함량 약 12~18%가 출제되지만 생리적 차이가 있다.
bone|손발의 뼈와 기능|한 손은 수근골 8개·중수골 5개·수지골 14개로 총 27개, 한 발은 족근골 7개·중족골 5개·지골 14개로 총 26개이다. 지지·보호·운동·무기질 저장 기능이 있다.|27개|26개
cuticle|큐티클 관리|큐티클은 네일 플레이트 표면에 붙는 죽은 각질이다. 푸셔와 니퍼로 불필요한 부분만 조심스럽게 정리하고 살아 있는 에포니키움까지 제거하거나 강하게 밀어 출혈시키지 않는다.|큐티클|에포니키움
gelrepair|젤 네일 보수|성장 부위 또는 들뜸 경계를 적절히 파일링하고 제품 규정에 맞게 젤을 얇게 도포하여 램프로 경화한다. 표면을 정돈하고 탑 젤로 마무리한다. 과도하게 갈거나 뜯지 않는다.
tip|네일 팁 선택과 접착|자연 손톱과 폭이 같거나 약간 큰 팁을 선택해 옆면을 조절한다. 팁을 약 45도에서 밀착시켜 기포를 방지한다. 풀 웰·하프 웰 등을 형태에 맞게 선택한다.|45도|90도
french|프렌치 스컬프처|네일 베드와 프리에지에 다른 색을 조합한다. 내추럴 프렌치는 프리에지에 내추럴 파우더, 네일 베드에 핑크 또는 클리어 파우더를 쓴다. 스마일라인의 좌우 균형과 선명함을 유지한다.|스마일라인|일자 라인
bleach|네일 화장품 용도|네일 표백제는 폴리시 착색 개선용, 폴리시 리무버는 에나멜 제거용, 보강제는 약한 자연네일 보강용, 에나멜 시너는 굳은 에나멜 희석용이다.|네일 표백제|폴리시 리무버
gel|젤 네일의 경화와 유형|젤은 광개시제가 포함된 올리고머 등으로 지정된 빛과 램프에 의해 경화한다. 하드 젤은 일반적으로 파일 제거, 소프트 젤은 제품 지침에 따라 아세톤으로 불려 제거한다. 아크릴은 리퀴드와 파우더로 경화한다.|젤|아크릴
acrylrepair|아크릴릭 네일 보수|들뜬 부분을 안전하게 제거하고 경계를 파일링한다. 자라난 자연 손톱에만 전처리하고 재료를 얹어 기존 인조 네일과 자연스럽게 이어지게 한 후 굳으면 표면을 정리한다.
polish|폴리시 도포|유분을 제거하고 베이스코트를 얇게 바른 후 색상을 얇게 도포하되 피부에 묻지 않게 한다. 탑코트는 광택과 지속력을 높인다. 굳은 에나멜에는 전용 시너를 사용한다.|베이스코트|탑코트
basecoat|베이스코트와 탑코트|베이스코트는 착색 방지와 폴리시 밀착을 돕고 탑코트는 광택·지속력을 높인다. 영양 공급이 탑코트의 주된 기능은 아니다.|베이스코트|탑코트
pedicure|페디큐어 작업|발과 발톱 위생 처리 → 폴리시 제거 → 발톱 모양 정리 → 족욕 및 큐티클 관리 → 컬러링·마무리 순서로 진행한다. 발톱 모서리를 깊게 자르지 않고 일자형을 유지한다.|페디큐어|매니큐어
lumbrical|손발 중간근|벌레근(충양근)은 손 또는 발의 해당 관절 굴곡과 지골간 관절 신전에 관여한다. 뼈사이근과 맞섬근도 손 근육이고 반힘줄근은 넓적다리 뒤쪽 근육이다.|벌레근|엄지맞섬근
koreanHistory|한국 네일미용의 역사|전통 봉선화 물들이기(염지갑화)는 시험에서 고려시대와 연결된다. 현대 네일산업은 1990년대 대중화, 1998년 민간자격시험 도입을 중심으로 출제된다.|고려시대|신라시대
matrix|네일 매트릭스와 루트|매트릭스(조모)는 손톱 세포를 생성하는 조직이다. 손상 시 네일 변형이 생길 수 있다. 네일 루트(조근)는 근위부 피부 아래의 손톱 부분, 루눌라는 매트릭스의 보이는 반달 부분이다.|매트릭스|네일 베드
growth|손발톱의 성장|매트릭스에서 생성된 세포가 각질화하며 앞으로 밀려 성장한다. 손톱은 하루 약 0.1mm로 발톱보다 빠르며 연령·계절·건강 등에 영향을 받는다. 손가락별 성장속도는 개인차가 있다.|매트릭스|프리에지
nailsplit|손톱의 병변 비교|오니코렉시스는 손톱 세로 갈라짐, 에그쉘 네일(조갑연화증)은 얇고 부드러운 손톱, 오니코시아노시스는 푸른 변색, 행네일은 주변 피부 거스러미이다.|오니코렉시스|조갑연화증
file|네일 파일과 그릿|그릿 숫자가 작을수록 연마 입자가 거칠고 클수록 곱다. 샌딩 파일은 표면 정리, 클리퍼는 길이 정리 용도이다.|그릿|파일 길이
bed|네일 베드와 자유연|네일 베드(조상)는 네일 플레이트 아래에서 받치는 혈관이 풍부한 조직이다. 프리에지(자유연)는 네일 베드에서 벗어난 끝부분이며 길이·모양을 조절할 수 있다.|프리에지|네일 베드
anatomy|인체의 구성단계|세포 → 조직 → 기관 → 계통 → 인체의 단계로 인체가 구성된다.|세포 → 조직 → 기관 → 계통 → 인체|세포 → 기관 → 조직 → 계통 → 인체
cuticleOil|큐티클 오일|큐티클 오일은 네일 주변과 큐티클의 보습과 유연화를 돕는 홈케어 제품이다. 구조적 보강을 위한 랩·젤·아크릴과 구분한다.|큐티클 오일|네일 보강제
slim|컬러링의 종류|프리 월 또는 슬림 라인은 양옆 사이드 월 부분을 남겨 손톱이 길고 가늘게 보이게 한다. 프렌치는 자유연 부분을 강조하고 풀코트는 전체를 덮는다.|슬림 라인|풀코트
pigment|손톱 변색·비후·고랑|손톱 변색은 색소·혈액순환·외상·제품 착색 등과 관련될 수 있다. 조갑비대는 과도한 두께, 고랑은 성장 이상 또는 외상 등에서 나타난다. 특정 영양 결핍만으로 질환을 단정하지 않는다.
boneStructure|뼈의 구조와 골격근|뼈는 골막·골조직·골수 등으로 구성된다. 골격근은 대체로 뼈에 부착되어 수의적으로 움직이는 횡문근이다.
onychial|손톱 감염 및 시술 제한|조갑염(오니키아), 진균증, 심한 박리나 손상은 감염 여부를 평가받도록 한다. 병변을 미용 시술로 치료하지 않으며 도구 위생을 지킨다.|조갑염|행네일
heatGel|젤 큐어링 발열|젤 광중합은 발열을 동반하며 두껍게 바르거나 얇고 손상된 네일의 경우 열감이 커질 수 있다. 통증을 참지 않게 하고 제품 지침에 맞춰 얇게 여러 층으로 시술한다.
primer|아크릴 프라이머|자연 네일 접착력 향상을 위한 전처리제이다. 일부 산성 제품은 피부 자극·화상 위험이 있어 제품 지침대로 소량 도포한다. 인조 네일 전체에 여러 번 바르지 않는다.
acrylRemove|아크릴 제거|제품에 맞는 용제로 불린 뒤 부드럽게 제거한다. 강제로 뜯거나 자연 네일까지 과도하게 갈지 않는다. 하드 젤과 소프트 젤의 제거법은 다르다.
form|네일 폼·스컬프처|네일 폼은 팁 없이 자유연을 연장·조형할 때 받침대로 쓴다. 자연 네일 끝과 간격 없이 좌우 균형을 맞추고 하이포니키움을 손상시키지 않는다.|네일 폼|네일 팁
shape|네일 모양과 구조|스퀘어는 끝이 직선형, 라운드는 둥글게 정리, 오벌은 타원형, 아몬드는 끝으로 갈수록 좁은 곡선형이다. 인조 네일은 C커브와 스트레스 포인트 인근 하이포인트를 고려한다.|스퀘어|오벌
pedTools|페디큐어 도구|토우세퍼레이터는 발가락 사이 컬러링 공간 확보, 페디파일은 각질 정리, 푸셔는 큐티클 관리, 클리퍼는 길이 정리에 쓴다. 콘커터는 굳은살 정리 도구로 과도하게 사용하지 않는다.|토우세퍼레이터|푸셔
nailOverlay|오버레이와 랩|실크·젤·아크릴 등으로 자연 손톱을 덮어 보강한다. 파일은 정돈 도구이다. 팁 위드 랩은 팁과 실크 등 랩, 글루·액티베이터를 활용하며 아크릴 파우더는 아크릴 시술 재료다.|실크|파일
nailHypon|하이포니키움과 주변 구조|하이포니키움(하조피)은 자유연 아래에서 외부 물질 침입을 막는 피부 경계이다. 네일 그루브(조구)는 옆의 홈, 페리오니키움은 주변 피부, 에포니키움은 근위부의 살아 있는 피부이다.|하이포니키움|네일 그루브
nailTools|네일관리 도구 비교|니퍼는 거스러미 등 죽은 각질 정리, 푸셔는 큐티클 밀기, 클리퍼는 자연 네일 길이, 팁 커터는 팁 길이, 아크릴 브러시는 비드 조형 용도이다. 우드스틱은 폴리시 여분·이물 제거 등에 사용한다.|팁 커터|네일 클리퍼
safety|화학물질 노출·이상 반응|화학제품 용기를 밀폐하고 환기·분진 관리 및 보호구를 사용한다. 스프레이와 피부 접촉을 줄이며 이상 반응이 생기면 사용을 중단한다. 심한 병변은 진료를 권한다.
footmuscle|발 근육의 구분|족배근은 발등의 근육과 관련한다. 비복근은 종아리 뒤쪽, 대퇴근은 넓적다리, 장골근은 골반 안쪽 근육이다.|족배근|대퇴근
fold|에포니키움과 조주름|에포니키움은 근위 네일 주름의 살아 있는 피부로 매트릭스를 보호한다. 그 아랫면에서 손톱판에 붙는 죽은 각질이 큐티클이다. 깊게 제거하지 않는다.|에포니키움|큐티클
nerve|말초신경과 손발 신경|뇌·척수는 중추신경계, 말초신경계는 중추와 신체를 연결한다. 감각신경은 자극을 중추로 전달하고 자율신경은 교감·부교감으로 구분한다. 액와신경은 상지, 복재신경은 하지와 관련된다.|말초신경|중추신경
onycholysis|조갑박리와 손톱 변형|조갑박리증은 플레이트가 네일 베드에서 떨어지는 상태, 조갑익상편(테리지움)은 주변 피부조직이 손톱판 위로 붙는 상태, 조갑종렬증은 갈라짐이다.|조갑박리증|조갑종렬증
tipMaterial|네일 팁 재료|일반 팁은 합성수지 등으로 성형된 제품으로 모양·곡률·폭이 다양하다. 리퀴드·파우더로 만드는 아크릴 스컬프처와 구분한다.
pinch|핀칭과 C커브|핀칭은 조형 중 인조네일 측면을 조절하여 자유연 단면의 C커브를 만드는 방법이다. 하이포인트는 길이 방향 높이이며 리프팅과 구분한다.|C커브|리프팅
radiation|젤 램프|젤 램프에는 UV와 LED 방식이 있으며 제품에 맞는 광원의 파장과 경화시간이 필요하다. LED는 광원 방식이지 단일 파장을 뜻하지 않는다.
dispenser|네일 작업용 용기|디스펜서는 액체를 필요한 양만 배출하는 용기이며 디펜디쉬는 소량의 리퀴드 등을 덜어 작업하는 용기이다.|디스펜서|디펜디쉬
relifting|젤의 리프팅|유수분 잔류, 부적절한 전처리, 자유연 처리 부족, 경화시간 불일치 등이 들뜸의 원인이 된다. 젤을 피부·큐티클에 닿게 하지 않고 들뜸 위를 그대로 덮지 않는다.
polymer|네일 에나멜 원료|니트로셀룰로오즈는 전통적인 피막형성제이고 톨루엔은 용매로 활용된 성분이다. 안료는 색상, 가소제는 피막 유연성에 관여한다.|니트로셀룰로오즈|톨루엔
wrist|손목뼈 위치|몸쪽 수근골은 주상골·월상골·삼각골·두상골, 먼쪽은 대능형골·소능형골·유두골·유구골이다. 요골·척골은 전완뼈이다.|주상골|유두골
boneGrowth|손톱 손상 원인|스트레스, 거친 파일링, 푸셔·니퍼의 부적절한 사용 등으로 손톱이 손상될 수 있다. 제품은 권장 범위만 사용한다.
mycotic|네일의 습기와 감염|인조재료 사이 들뜸에 수분이 갇히면 미생물 증식에 유리할 수 있다. 녹색 변색 등은 원인을 확인하고 특정 수분량을 안전 기준으로 삼지 않는다.
gradient|그라데이션 컬러링|색의 농도나 색상이 자연스럽게 변하는 표현이다. 스폰지·브러시·젤 등을 이용하며 진해지는 방향은 디자인에 따라 달라진다.|그라데이션|풀코트
acrylDefect|인조 네일 결함과 보수|기포·변색·갈라짐·리프팅 등은 혼합·작업 조건이나 시술 방식이 원인일 수 있다. 새로 자란 자연 네일과 기존 인조네일을 자연스럽게 연결한다.
`.trim();
const common = `
vector|감염병 매개체|파리는 장티푸스·이질·콜레라 등을 기계적으로 옮길 수 있다. 발진티푸스는 이, 말라리아·일본뇌염·황열은 모기, 쯔쯔가무시병은 털진드기 유충, 페스트는 벼룩과 관련된다.|털진드기|모기
malnutrition|영양결핍증|콰시오르코르는 심한 단백질 영양결핍, 펠라그라는 비타민 B3, 각기병은 B1, 괴혈병은 C, 구루병은 D 결핍과 관련된다.|콰시오르코르|괴혈병
uv|자외선 파장과 피부|파장은 UVC가 가장 짧고 UVB, UVA, 가시광선 순이다. UVB는 일광화상과 비타민 D 합성에 관여하며 광노화는 누적 노출에 의한 만성 변화이다. 적외선은 주로 온열 작용을 한다.|UVB|UVA
uvcab|자외선 소독 장비|자외선은 직접 닿는 면에 주로 작용한다. 가위는 벌려 두고 여러 장의 타월을 겹쳐 넣지 않는다. 표면 오염물부터 제거한 다음 적절한 소독법을 사용한다.
metal|금속 기구 소독 후 처리|금속 가위는 소독 후 수분을 제거하고 재질에 맞게 건조·윤활하여 보관한다. 탄산나트륨을 발라두거나 부식성 소독제를 사용하지 않는다.
organism|미생물과 세포 구조|세균·진균·원충·바이러스는 미생물학이나 감염학의 대상이다. 편모는 운동 구조, 벼룩은 곤충이다. 바이러스는 숙주세포에 의존해 증식하며 일반 항생제는 바이러스에 작용하지 않는다.|편모|세균
boil|자비소독|자비소독은 물을 끓여 열에 견디는 기구를 처리하는 물리적 방법이다. 전통 시험에는 100℃에서 20분 등이 출제되나 모든 포자를 제거하는 멸균법은 아니다.|자비소독|건열멸균
intermittent|간헐멸균법|일정 시간 가열한 후 방치하여 생존 포자의 발아를 유도하고 다시 가열하는 방식이다. 고압증기멸균과 구별한다.|간헐멸균|고압증기멸균
sterile|소독·멸균·방부|소독은 병원성 미생물의 수를 줄여 감염 위험을 낮추고 멸균은 포자를 포함한 모든 미생물을 제거한다. 방부는 미생물 발육을 억제해 부패를 막는다.|멸균|소독
arrector|입모근|입모근은 모낭과 연결된 평활근이며 추위 등을 느낄 때 수축해 털을 세운다. 체온 조절 반응에 관여한다.|체온 조절|피지 분비
skinType|피부 유형|지성피부는 피지 분비가 많고 건성피부는 유수분이 부족하며 중성피부는 균형 잡힌 상태이다. 복합성피부는 T존이 번들거리고 볼은 건조하다.|복합성피부|지성피부
melasma|기미와 색소 침착|기미는 표피형·진피형·혼합형으로 분류한다. 유전·자외선·호르몬 변화 등이 관련된다. 피하조직형은 일반적 분류에 속하지 않는다.|혼합형|피하조직형
vitamin|수용성·지용성 비타민|지용성은 A·D·E·K, 수용성은 B군과 C이다. C는 열과 산화에 민감하고 콜라겐 형성에 필요하다. B2(리보플라빈) 결핍은 구각염·피부염과 관련된다.|비타민 B|비타민 E
herpes|바이러스성 피부질환|단순포진은 단순포진바이러스에 의한 감염, 대상포진은 수두대상포진바이러스 재활성화에 의한 질환이다. 무좀·두부백선·족부백선은 진균 감염이다.|대상포진|족부백선
lawDefinition|공중위생영업 유형|숙박·목욕장·이용·미용·세탁업 등은 공중위생영업 유형이다. 머리카락·수염을 깎거나 다듬어 용모를 단정하게 하는 업무는 이용업과 관련되며 미용업은 종별 업무범위가 다르다.
lawReturn|면허증 반납과 보관|면허 취소·정지 시 면허증 반납 및 정지기간 중 보관은 관할 시장·군수·구청장의 업무에 해당한다. 처분권한과 교육 실시기관을 구별한다.|시장·군수·구청장|보건복지부장관
lawImprove|위생 개선·행정처분|시설·설비 및 위생관리 의무 위반 시 개선 요구와 행정처분이 가능하다. 지위승계 신고 위반은 별도 신고 의무이다.
lawRules|미용업 위생관리·업무범위|미용 업무에서 의료행위·의료기기·의약품을 이용한 시술을 하지 않으며 일회용 도구는 고객별로 사용한다. 면허 종별 업무범위를 준수한다.
lawAuthority|공중위생 평가·처분 기관|시·도지사와 시장·군수·구청장의 위생서비스 평가·포상·감독 등의 역할을 구별한다. 2016년 기출은 사행행위 제공 시 1차 영업정지 1월을 제시했으나 최신 기준을 확인한다.
emulsion|유화와 에멀전|물·기름 등 섞이지 않는 액체를 작은 방울로 분산해 안정화한 것이 에멀전이다. 유화는 크림·로션, 분산은 안료 등 고체 입자의 혼합, 가용화는 소량의 난용성 성분을 투명하게 녹이는 기술이다.|유화|분산
deodorant|데오도란트|체취 발생을 줄이는 제품이다. 일부 항균성분은 상재균 증식을 억제한다. 바디샴푸는 세정, 샤워코롱은 향 부여가 주목적이다.|데오도란트|샤워코롱
cosActives|기능성 화장품 성분 비교|비타민 C·알부틴은 미백 관련, AHA(글리콜산 등)는 각질 탈락 관련, 레티노이드는 피부 개선 관련, DHA는 셀프태닝 색상 형성과 관련된다. DHA는 자체 자외선 차단제로 보지 않는다.|DHA|AHA
preservative|방부제의 조건|유효 농도에서 미생물 증식을 억제하고 제품 품질·기능을 유지해야 하며 안전성이 중요하다. 독특한 냄새·색은 요구사항이 아니다.
essential|에센셜 오일|식물의 꽃·잎·과피·뿌리 등에서 얻는 휘발성 방향 성분이다. 빛·열·공기에 민감해 밀폐 차광 용기에 보관한다. 일부 감귤류 오일은 광독성 위험이 있다.|에센셜 오일|광물성 오일
basicCos|기초화장품과 메이크업|기초화장품은 세정·정돈·보습·보호의 목적이고 피부 결점을 색소로 가리는 것은 메이크업 화장품의 역할이다.|기초화장품|메이크업 화장품
photoCos|자외선 차단 성분|이산화티탄은 무기 자외선 차단 성분이다. 옥틸메톡시신나메이트·벤조페논 등은 유기 차단 성분의 예이다. 차단제는 홍반·과색소·광노화 예방에 도움을 주며 미백제와 구분한다.|이산화티탄|옥틸메톡시신나메이트
lactation|모유와 초유|초유에는 영양과 면역 관련 성분이 들어 있다. 수유 전 손 위생을 지키고 모유수유는 일정 조건에서 배란을 억제할 수 있으나 피임 효과를 무조건 전제하지 않는다.
vaccination|예방접종과 면역|BCG는 결핵, DPT는 디프테리아·백일해·파상풍, MMR은 홍역·유행성이하선염·풍진 관련 백신이다. B형간염은 출생 직후 접종하는 백신에 포함된다.|BCG|MMR
water|상수와 수질 지표|대장균군은 수질 오염 지표다. 상수 소독에는 염소·오존 등이 사용되며 석탄산·승홍을 음용수 소독제로 사용하지 않는다.|염소|석탄산
reservoir|감염병 발생 요소|병원체(병인)·숙주·환경이 상호작용한다. 병원소는 병원체가 생존·증식하는 곳으로 사람·동물·토양 등이 될 수 있다. 건강보균자는 증상 없이 전파할 수 있고 오염된 물은 매개체가 될 수 있다.|병원체·숙주·환경|병원체·유전·환경
waste|폐기물 처리|매립·소각·재활용 등의 방법이 있으며 전통 공중보건 시험에서는 소각이 유기물 및 병원체 처리의 위생적인 방식으로 출제된다. 실제로는 폐기물 배출 및 환경규제를 적용한다.
age|인구 연령군과 영아사망률|5~9세 연령군은 만 5세 이상 만 10세 미만이다. 영아사망률은 해당 기간 1세 미만 영아 사망수를 출생아 수로 나눈 뒤 1,000을 곱한다.|1,000|100
storage|소독제 보관과 사용|제품 지침에 맞는 농도·접촉시간을 적용하고 밀폐·차광·안전 보관한다. 염소제는 열과 빛에 의해 분해될 수 있고 부식·유기물·물의 경도 등도 영향을 준다.
diseaseSpread|접촉·비말·수인성 감염|전염성 결막염·트라코마는 오염된 타월 등 접촉, 인플루엔자·디프테리아는 호흡기 전파, 세균성 이질·장티푸스·콜레라는 물과 음식 등을 통한 전파에 주의한다.
alkali|세정제와 피부 균형|비누는 일반적으로 알칼리성이며 피부 산성막 균형에 영향을 줄 수 있다. 피부 장벽 지질을 지나치게 제거하지 않는 제품이 좋다. 바디샴푸는 세정력·거품·안전성을 고려한다.
toner|화장수의 기능|유연화장수는 수분 공급·피부 유연화, 수렴화장수(아스트린젠트)는 지성 피부 등의 정돈에 사용된다. 노폐물 배설 촉진은 주된 기능이 아니다.|수렴화장수|유연화장수
lanolin|유성 원료와 왁스|라놀린은 양모에서 얻는 동물성 왁스이다. 왁스는 제품의 경도와 피막에 기여하며 고급 지방산과 고급 알코올의 에스테르 등이 포함된다.|라놀린|스쿠알렌
albinism|백색증과 백반증|백색증은 선천적 멜라닌 생성 이상으로 햇빛에 취약할 수 있다. 백반증은 멜라닌세포 소실 또는 기능 저하에 의한 후천적 탈색소 질환이다.|백반증|기미
lawOutside|영업소 외 업무 예외|원칙적으로 신고된 영업소에서 업무를 수행하며 거동이 어려운 고객이나 행사 등 법령에서 정한 예외가 있을 수 있다. 최신 조문에서 요건을 확인한다.
lawSuccess|영업자의 지위승계|양도·상속·법인 합병·법정 인수 절차 등에 따라 영업자 지위승계가 가능하다. 이용·미용업은 면허요건이 있으며 관할 시장·군수·구청장에게 신고한다.|시장·군수·구청장|보건복지부장관
chemical|소독 성분의 종류|오존·과산화수소·염소계 등은 산화 작용 이용, 페놀·크레졸은 단백질과 막에 작용한다. 승홍은 수은 함유 유해 소독제이므로 역사적 지식으로 구별한다.
spore|세균의 아포|일부 세균은 불리한 환경에서 내성이 강한 아포를 생성하고 적합한 환경에서 다시 발아한다. 협막·세포벽·편모 등과 구별한다.|아포|편모
healthIndex|보건지표와 사회보장|평균수명·조사망률·비례사망지수 등은 전통적인 건강수준 비교 지표이다. 사회보험은 보험 방식의 소득·의료보장, 공적부조는 저소득층 최저생활·의료보장과 관련된다. 의료보호는 의료급여와 관련된 옛 용어이다.
fluke|식품 매개 기생충과 식중독|폐흡충은 감염된 민물 게·가재의 생식, 열두조충류는 일부 생선 생식과 관련된다. 솔라닌은 녹색 또는 싹이 난 감자에 많다. 복어독 등은 별도 독소이다.|솔라닌|테트로도톡신
phenol|석탄산과 석탄산계수|석탄산계수는 소독제 살균력을 석탄산과 비교하는 전통 지표이다. 페놀계는 자극과 독성이 있고 포자까지 확실히 제거하는 멸균제로 취급하지 않는다.|석탄산계수|부향률
quarantine|검역과 감염 관리|검역은 감염병 해외 유입·유출 위험을 줄이기 위한 사람·운송수단·화물 등의 검사와 조치이다. 감시·격리·전파예방 등과 구분한다.|검역|감시
melanocyte|멜라닌세포|표피 기저층에 주로 위치하며 멜라닌을 생성해 각질형성세포에 전달한다. 유극층·과립층·투명층·각질층 및 진피 망상층과 구별한다.|기저층|각질층
calcium|칼슘의 기능|칼슘은 뼈·치아의 주요 무기질이자 근육수축·신경전달·혈액응고에 관여한다. 철은 헤모글로빈, 요오드는 갑상선호르몬과 관련된다.|칼슘|철
aging|피부 노화와 건강|노화 피부는 유수분이 부족하고 탄력이 저하될 수 있다. 수면·영양·보습·자외선 방어가 중요하며 지나친 일광욕은 광노화를 높인다.
lawMethods|법정 소독기준|공중위생관리법령에 물리·화학적 소독기준이 규정된다. 과거 기출의 온도·시간·농도 적용 전 최신 기준 및 제품 허가사항을 확인한다.
lawHearing|행정 청문과 변경신고|현행 제12조는 미용사 면허취소·면허정지, 영업정지·시설 사용중지·폐쇄 명령에 앞서 청문 절차를 두고 있다. 소재지 등 중요사항 변경은 별도 변경신고 대상이다.|청문|열람
cosAzulene|아줄렌과 피부 진정|아줄렌은 카모마일 등의 정유 관련 성분으로 피부 진정 목적으로 사용된다. 비타민 C·알부틴·코직산·감초는 미백 관련 원료이다.|아줄렌|알부틴
rinse|린스의 기능|린스·컨디셔너는 모발 표면 정돈·정전기 방지·광택·빗질성을 높인다. 강한 세정이 주목적인 제품은 샴푸이다.|린스|샴푸
lawBusiness|영업신고·폐쇄 조치|미용업은 신고 후 영업하며 무신고 영업, 지위승계·중요사항 변경신고 위반, 폐쇄명령 뒤 영업은 별도 행정처분·벌칙 규정의 대상이다. 징역·벌금 수치는 최신 법령을 확인한다.
lawArea|영업장 시설·변경 기준|명칭·소재지·대표자 및 일정 비율 이상 면적 변경은 변경신고 검토 대상이다. 2015년 시험에서는 3분의 1 및 조명도 75룩스가 출제됐으나 최신 시설·신고 기준을 확인한다.
cosReg|기능성 화장품 법령|화장품법의 기능성 화장품 범위는 개정된다. 미백·주름개선·자외선 차단 외에 화장품법 시행규칙 제2조(2026년)는 여드름성 피부 완화용 인체세정 제품도 포함한다. 여드름 기능성 화장품을 부정하는 과거 문항과 구별한다.
cleansing|손 세정제와 보습제|핸드워시·비누는 세정, 손 소독제(새니타이저)는 손 소독, 핸드크림은 보습이 목적이다. 보습제는 보습능력·혼용성 등을 고려한다.|새니타이저|핸드크림
aroma|아로마 오일 특성|라벤더 등 에센셜 오일은 방향성 제품 원료로 활용한다. 향으로 인한 이완 등 전통적 설명과 질환 치료·모유 생성 등의 의학적 효과 주장을 구분한다.
lesion|원발진과 속발진|원발진은 구진·반점·수포·면포처럼 최초 피부 변화, 속발진은 가피·미란·반흔·위축 등 후속 변화이다.|구진|가피
skinCollagen|진피의 콜라겐과 엘라스틴|콜라겐은 진피의 강도와 구조 유지, 엘라스틴은 탄성과 형태 회복에 관여한다. 멜라닌은 자외선 방어에 관여하는 색소이다.|엘라스틴|콜라겐
skinLayers|피부 구조|피부는 표피·진피·피하조직으로 이어진다. 표피와 진피 경계는 물결 형태이며 피하조직에 지방세포가 많이 존재한다.|피하조직|각질층
illum|실내 조명과 습도|조명은 눈부심·그림자·열·위험을 줄이고 충분하고 균일한 조도를 확보한다. 과거 시험에서는 쾌적 습도 40~70%를 제시한다.
lightAir|공기 오염과 자정|공기 오염물은 희석·산화·햇빛의 자외선 등으로 감소할 수 있다. 광합성은 CO₂를 흡수하는 과정이며 이산화황은 식물에 유해한 오염물이다.
waterHard|소독제 희석과 경도|일부 소독·세정 성분은 물의 경도에 따라 효력이 달라질 수 있다. 제품 지침에 따라 희석하며 원액과 희석액 농도를 표시한다.
membrane|구강 점막 구조|구강 점막은 부위와 기능에 따라 각화성 또는 비각화성 상피로 나뉜다. 경구개 등 저작 점막은 각화와 관련된다.
moisture|피부 흡수|피부 흡수에는 분자량·지용성·제형·각질층 상태 등이 영향을 준다. 일반적으로 분자량이 작으면 상대적으로 투과하기 쉬우며 제형 하나만으로 흡수율을 단정하지 않는다.
ph|세균 증식 조건|많은 세균은 중성 부근 pH 6~8에서 잘 자라지만 종류마다 다르다. 호기성 세균은 산소가 필요한 반면 파상풍균은 혐기성 세균이다.|파상풍균|결핵균
calcDilute|희석 농도 계산|10% 원액 200mL를 2%로 만들면 총부피는 10×200÷2=1,000mL이다. 추가할 물의 양은 1,000-200=800mL이다.|800mL|1,000mL
`.trim();
const mappings = {
  k420160710: `class nutrition infection co2 healthadm immunity environment physical autoclave handwash peroxide heating alcohol alcohol smoking acne hair milia vitA sweat sebum lawFacility lawInspector lawNotice lawFine lawEdu lawLicense lawClose cosLip cosQual retinol cosPurpose perfume surfactant sun mani history vent keratin maniseq handmuscle toolsHyg safety handmuscle onychophagy healthy toolsHyg customer bone customer cuticle gelrepair tip french bleach gel acrylrepair maniseq polish toolsHyg`,
  k420160402: `environment healthadm vector population malnutrition class smoking autoclave uvcab metal organism boil intermittent sterile sebum arrector uv skinType melasma vitamin herpes lawDefinition lawEdu lawReturn lawImprove lawRules lawAuthority lawAuthority emulsion deodorant cosActives preservative cosPurpose essential basicCos lumbrical koreanHistory matrix growth healthy onychophagy lumbrical file customer keratin history bed onychophagy bone keratin acrylrepair pedTools nailOverlay shape pedicure gel tip basecoat maniseq french`,
  k420160124: `vitamin reservoir waste age lactation immunity vaccination organism alcohol sterile diseaseSpread water organism storage vitamin uv albinism herpes uv sebum sweat lawNotice lawFacility lawAuthority lawReturn lawOutside lawSuccess lawFine perfume cosQual photoCos toner lanolin alkali alkali file nailsplit anatomy history cuticleOil slim pigment matrix lumbrical boneStructure healthy growth chemical koreanHistory onychial heatGel french primer maniseq acrylRemove pedTools tip shape form pedicure`,
  k420151010: `population lightAir diseaseSpread healthIndex quarantine vector nutrition autoclave organism chemical diseaseSpread phenol autoclave preservative acne melanocyte acne sweat uv calcium aging lawMethods lawEdu lawReturn lawFine lawHearing lawHearing lawLicense toner cosAzulene perfume rinse lanolin cosQual cosAzulene history matrix safety nailHypon keratin wrist onychial nailTools handmuscle customer safety footmuscle safety koreanHistory onychophagy cuticle slim gel primer tip acrylrepair pedTools nailTools pedicure tip`,
  k420150719: `healthadm reservoir water vaccination fluke healthIndex immunity surfactant spore physical phenol preservative organism toolsHyg skinLayers aging nutrition sun albinism lesion skinLayers lawBusiness lawEdu lawFine lawArea lawClose lawArea lawLicense toner basicCos cosActives cleansing cosAzulene aroma sun mani handmuscle history fold nerve onycholysis bed bed customer matrix cuticle bone healthy tipMaterial nailsplit acrylRemove french pinch form pedicure pedTools cuticle nailOverlay gel polish`,
  k420150404: `diseaseSpread illum healthadm illum fluke diseaseSpread lesion chemical skinCollagen reservoir storage chemical chemical waterHard sterile healthIndex melasma membrane lawArea slim essential nerve lawLicense skinCollagen melasma cosReg boneGrowth bone mycotic cosAzulene nailTools customer cleansing bleach lawAuthority boneStructure shape mani dispenser moisture cuticle emulsion malnutrition lawEdu lawBusiness skinLayers lawRules basecoat lawFine keratin mani shape tip form polish acrylrepair pedTools relifting form growth`,
  k420141116: `diseaseSpread immune2 reservoir healthadm class phenol melanocyte chemical skinLayers lawAuthority photoCos lawLicense essential growth customer ph ph fluke lightAir age lesion lawArea emulsion cosQual matrix radiation alcohol wrist nailTools herpes history calcDilute onycholysis vector french uv healthy boil keratin vitA french lawNotice polymer lawBusiness basicCos nailHypon nerve pedicure polish lawFine bed pigment lumbrical mani lawInspector gradient acrylDefect tip gel primer`,
};
const bank = new Map([raw,nail,common].join('\n').split('\n').map(line => {
  const [id,title,body,answer='',other=''] = line.split('|');
  if (!id || !body) throw new Error(`Bad review lesson: ${line}`);
  return [id,{title,body,answer,other}];
}));
export function reviewBeautyNail(papers) {
  const rows = {}, unresolved = [], audits = [];
  for (const paper of papers) {
    const ids = mappings[paper.exam_id]?.split(/\s+/) ?? [];
    const selected = rows[paper.exam_id] = [];
    for (const q of paper.questions) {
      const lesson = bank.get(ids[q.number - 1]);
      if (!lesson) { unresolved.push(`${paper.exam_id}:${q.number}`); continue; }
      const {title,body,answer,other} = lesson;
      const validDrill = !!(answer && other && body.split(answer).length === 2);
      const correct = q.choices.find(choice => choice.is_correct)?.number;
      const positions = [0, ...(q.images?.length ? [1] : []), ...(correct ? [correct + 1] : [])];
      selected.push([q.number,positions,title,body,validDrill?answer:'',validDrill?other:'',validDrill?undefined:'summary']);
      if (paper.exam_id === 'k420150404' && q.number === 44) {
        selected.push([q.number,positions,'위생교육 기록 관리','공중위생관리법 시행규칙 제23조의 위생교육 기록 보관기간은 2년 이상이다.','2년','1년',undefined]);
      }
      audits.push({examId:paper.exam_id,number:q.number,choicesRead:q.choices.length,sourceImages:!!q.images?.length||q.choices.some(choice=>choice.images?.length),lesson:ids[q.number-1]});
    }
    if (ids.length !== paper.questions.length) throw new Error(`${paper.exam_id}: ${ids.length} mapped rows, expected ${paper.questions.length}`);
  }
  return {rows,unresolved,audit:audits};
}
