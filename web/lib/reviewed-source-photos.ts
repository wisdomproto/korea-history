import plates from "./history-plates.json";
import sites from "./atlas-site-register.json";
import { comparable } from "./note-passages";
import type { HistoryEvent } from "./history-events";
import type { StudySource } from "./source-types";

type PhotoKind = "artifact" | "site" | "record" | "archive";
type PlateLink = {
  id: number;
  kind: PhotoKind;
  caption: string;
  terms: string[];
  events?: string[];
  matches?: number[];
  additionalNotes?: string[];
  notes?: string[];
};

// Independently credited original photos and artworks already used by the study board.
// The selection excludes reconstructed illustrations, diagrams, portraits invented by AI,
// and photos already in the heritage catalog. Explicit exam references come from the
// reviewed plate metadata or the matching image questions.
const plateLinks: PlateLink[] = [
  { id: 4, kind: "artifact", caption: "신석기 · 덧무늬 토기", terms: ["신석기", "덧무늬 토기"], events: ["neolithic"] },
  { id: 6, kind: "site", caption: "청동기 · 전북 고창", terms: ["청동기", "고인돌"], events: ["bronze", "n716-2000-1"] },
  { id: 8, kind: "site", caption: "청동기 · 강화 부근리", terms: ["청동기", "고인돌"], events: ["bronze", "n716-2000-1"] },
  { id: 7, kind: "artifact", caption: "청동기 · 민무늬 토기", terms: ["청동기", "민무늬 토기"], events: ["bronze"] },
  { id: 16, kind: "artifact", caption: "고구려와 신라 · 경주 호우총", terms: ["광개토대왕", "호우명 그릇"], events: ["n104-400", "gwanggaeto"], matches: [73006] },
  { id: 164, kind: "artifact", caption: "백제 · 칠지도 복제품", terms: ["근초고왕", "칠지도"], events: ["n104-370-1", "n104-370"] },
  { id: 17, kind: "artifact", caption: "백제 · 능산리 절터 출토", terms: ["능산리 고분군", "백제 금동 대향로"], events: ["n110-600"], matches: [47005] },
  { id: 18, kind: "site", caption: "백제 · 공주 무령왕릉", terms: ["무령왕", "무령왕릉"], events: ["n111-525", "n104-510", "n104-501-b", "n716-2015"] },
  { id: 19, kind: "site", caption: "신라 · 경주 분황사", terms: ["선덕여왕", "분황사 모전석탑"], events: ["n112-634", "n104-635", "n716-2000"], matches: [48009,78014] },
  { id: 20, kind: "site", caption: "고구려 · 중국 지안", terms: ["장수왕", "광개토대왕", "광개토대왕릉비"], events: ["n104-414", "n104-400", "gwanggaeto"], matches: [44005] },
  { id: 21, kind: "site", caption: "신라 · 경주", terms: ["선덕여왕", "첨성대"], events: ["n104-635", "n104-632-b", "n716-2000"], matches: [48009], additionalNotes: ["s7-16"] },
  { id: 26, kind: "artifact", caption: "가야 · 철제 갑옷과 투구", terms: ["금관가야", "가야 철제 갑옷"], events: ["n102-250", "n105-480"], matches: [73006] },
  { id: 27, kind: "artifact", caption: "대가야 · 고령 지산동 32호분", terms: ["대가야", "가야 금동관"], events: ["n105-480", "n104-562"] },
  { id: 29, kind: "artifact", caption: "통일 신라 · 경주 성덕 대왕 신종", terms: ["성덕 대왕 신종", "불교 문화"], events: ["n107-771"] },
  { id: 30, kind: "site", caption: "통일 신라 · 경주 감은사지", terms: ["문무왕", "신문왕", "감은사지 석탑"], events: ["n107-682-1", "n107-681-1"], matches: [62006] },
  { id: 31, kind: "site", caption: "발해 · 정혜 공주 묘역", terms: ["정혜공주묘", "정혜 공주 묘역", "문왕"], events: ["n109-780"], matches: [72007] },
  { id: 59, kind: "artifact", caption: "발해 · 국립중앙박물관 전시", terms: ["발해 금동불", "발해 불교"], events: [] },
  { id: 37, kind: "artifact", caption: "백제 · 부여 외리 출토 벽돌", terms: ["산수무늬 벽돌"], events: [] },
  { id: 38, kind: "site", caption: "백제 · 충남 서산", terms: ["서산 마애삼존불", "서산 마애 삼존상"], events: ["n113-650"], matches: [67016] },
  { id: 39, kind: "artifact", caption: "백제 · 무령왕릉 출토 석수", terms: ["무령왕릉", "무령왕", "석수"], events: ["n111-525", "n104-510"], matches: [73006,47005], additionalNotes: ["s1-04"] },
  { id: 40, kind: "artifact", caption: "신라 · 경주 금령총 출토", terms: ["돌무지덧널무덤", "기마 인물형 명기"], events: ["n111-490"] },
  { id: 41, kind: "record", caption: "고구려 · 고분 벽화", terms: ["굴식 돌방무덤", "고구려 고분 벽화"], events: ["n111-450"], matches: [44005] },
  { id: 42, kind: "artifact", caption: "신라 · 금관총 금관", terms: ["돌무지덧널무덤", "신라 금관"], events: ["n111-490"], matches: [47005] },
  { id: 43, kind: "site", caption: "백제 · 익산 미륵사지", terms: ["무왕", "미륵사지 석탑"], events: ["n104-639", "n716-2015"], matches: [72017,67004], additionalNotes: ["s7-16"] },
  { id: 44, kind: "site", caption: "백제 · 부여 정림사지 오층석탑", terms: ["정림사지 오층석탑", "백제 역사 유적 지구"], events: ["n112-600", "n716-2015"], matches: [78014,72017] },
  { id: 46, kind: "site", caption: "통일 신라 · 불국사 삼층석탑", terms: ["석가탑", "불국사", "석굴암·불국사"], events: ["n112-1966", "seokguram", "n716-1995"] },
  { id: 47, kind: "site", caption: "통일 신라 · 불국사 다보탑", terms: ["다보탑", "불국사", "석굴암·불국사"], events: ["seokguram", "n716-1995"] },
  { id: 48, kind: "site", caption: "통일 신라 · 구례 화엄사", terms: ["화엄사 사사자 석탑"], events: [] },
  { id: 50, kind: "site", caption: "발해 · 상경 용천부 흥륭사 석등", terms: ["발해 석등", "상경 용천부"], events: ["n109-755"], additionalNotes: ["s1-09"] },
  { id: 51, kind: "site", caption: "통일 신라 · 화순 쌍봉사", terms: ["철감선사탑", "선종"], events: ["n108-850"], additionalNotes: ["s1-08"] },
  { id: 52, kind: "site", caption: "고려 · 평창 월정사 팔각 구층석탑", terms: ["월정사 구층석탑"], events: [], matches: [78014,72017], additionalNotes: ["s2-11"] },
  { id: 53, kind: "site", caption: "고려 · 경천사지 십층석탑", terms: ["경천사지 십층석탑"], events: ["n112-1348"], matches: [56016], additionalNotes: ["s2-11"] },
  { id: 54, kind: "site", caption: "조선 · 서울 탑골공원", terms: ["세조", "원각사지 십층석탑"], events: ["n112-1467", "n302-1466"] },
  { id: 55, kind: "artifact", caption: "삼국 시대 · 금동 반가사유상", terms: ["반가사유상"], events: ["n113-600"] },
  { id: 56, kind: "artifact", caption: "고구려 · 연가 7년명 금동여래입상", terms: ["연가 7년명 금동여래입상", "연가 7년명 여래입상"], events: ["n113-550"], matches: [69006] },
  { id: 57, kind: "site", caption: "통일 신라 · 경주 남산 칠불암", terms: ["칠불암 마애불상군"], events: [] },
  { id: 58, kind: "site", caption: "고려 · 논산 관촉사", terms: ["관촉사 석조 미륵보살입상"], events: ["n113-1000"], matches: [67016] },
  { id: 60, kind: "site", caption: "고려 · 파주 용미리", terms: ["용미리 마애 이불 입상"], events: [], matches: [67016] },
  { id: 61, kind: "artifact", caption: "고려 · 영주 부석사 무량수전", terms: ["부석사 소조 여래좌상"], events: [], matches: [69006] },
  { id: 78, kind: "artifact", caption: "고려 · 나전 칠기", terms: ["고려 나전 합", "나전 칠기"], events: [] },
  { id: 166, kind: "record", caption: "고려 · 수월관음도", terms: ["수월관음도", "고려 불화"], events: [] },
  { id: 167, kind: "artifact", caption: "고려 · 순청자", terms: ["청자 참외 모양 병", "청자"], events: [], additionalNotes: ["s2-08"] },
  { id: 168, kind: "artifact", caption: "고려 · 상감 청자", terms: ["청자 상감 운학문 매병", "청자"], events: [], additionalNotes: ["s2-08"] },
  { id: 79, kind: "site", caption: "고려 · 안동 봉정사 극락전", terms: ["봉정사 극락전", "산사"], events: ["n716-2018"] },
  { id: 80, kind: "site", caption: "고려 · 영주 부석사 무량수전", terms: ["부석사 무량수전", "산사"], events: ["n716-2018"] },
  { id: 81, kind: "site", caption: "고려 · 예산 수덕사 대웅전", terms: ["수덕사 대웅전", "산사"], events: [] },
  { id: 82, kind: "artifact", caption: "고려 · 해인사 대장경판", terms: ["팔만대장경", "대장도감"], events: ["n716-2007-1"], additionalNotes: ["s2-06", "s7-16"] },
  { id: 83, kind: "artifact", caption: "고려 · 금속 활자 인쇄본 직지", terms: ["직지", "직지심체요절"], events: ["n716-2001"], additionalNotes: ["s7-16"] },
  { id: 84, kind: "site", caption: "조선 · 고려대장경을 보관하는 건물", terms: ["해인사 장경판전"], events: ["n716-1995-1"], additionalNotes: ["s7-16"] },
  { id: 87, kind: "site", caption: "조선 · 서울 종묘 정전", terms: ["태조", "조선 건국", "종묘"], events: ["joseon", "n301-1394", "n716-1995-2"], additionalNotes: ["s3-02", "s7-16"] },
  { id: 88, kind: "site", caption: "조선 · 흥선 대원군 때 중건된 경복궁 근정전", terms: ["태조", "조선 건국", "경복궁"], events: ["joseon", "n301-1394"], additionalNotes: ["s3-02", "s3-15", "s5-01"] },
  { id: 90, kind: "artifact", caption: "조선 · 천상열차분야지도 목판본", terms: ["태조", "천상열차분야지도"], events: ["n301-1394"] },
  { id: 92, kind: "artifact", caption: "조선 · 훈민정음 해례본 실물", terms: ["세종", "훈민정음 해례본"], events: ["n302-1443", "n716-1997-2"], additionalNotes: ["s3-15", "s7-16"] },
  { id: 97, kind: "artifact", caption: "조선 전기 · 분청사기", terms: ["분청사기"], events: [] },
  { id: 98, kind: "artifact", caption: "조선 후기 · 백자 달항아리", terms: ["백자", "백자 달항아리"], notes: ["s4-05"], events: [] },
  { id: 99, kind: "record", caption: "조선 전기 · 강희안", terms: ["고사관수도", "강희안"], events: [], matches: [72023,65022] },
  { id: 100, kind: "record", caption: "조선 전기 · 안견", terms: ["몽유도원도", "안견"], events: [], matches: [65022,56033] },
  { id: 107, kind: "artifact", caption: "조선 후기 · 수원 화성의 거중기 모형", terms: ["정조", "정약용", "수원 화성", "거중기"], events: ["n401-1776", "n404-1818", "n716-1997-1"] },
  { id: 108, kind: "artifact", caption: "조선 후기 · 김정호의 지도", terms: ["대동여지도", "김정호"], events: [] },
  { id: 110, kind: "artifact", caption: "조선 후기 · 청화 백자", terms: ["청화 백자", "백자"], events: [] },
  { id: 111, kind: "record", caption: "조선 후기 · 김홍도 풍속화", terms: ["김홍도", "씨름"], events: ["n405-1795"] },
  { id: 112, kind: "record", caption: "조선 후기 · 신윤복 풍속화", terms: ["신윤복", "월하정인"], events: ["n405-1795"] },
  { id: 113, kind: "record", caption: "조선 후기 · 김득신 풍속화", terms: ["김득신", "파적도"], events: ["n405-1795"] },
  { id: 114, kind: "record", caption: "조선 후기 · 김정희", terms: ["김정희", "세한도"], events: [], matches: [78026,65022,56033] },
  { id: 115, kind: "record", caption: "조선 후기 · 정선 진경 산수화", terms: ["정선", "금강전도"], events: ["n405-1750"], matches: [72023] },
  { id: 116, kind: "record", caption: "조선 후기 · 정선 진경 산수화", terms: ["정선", "인왕제색도"], events: ["n405-1750"], matches: [65022,56033] },
  { id: 120, kind: "site", caption: "대한제국 수립 무렵 · 서울 독립문", terms: ["독립 협회", "독립문"], events: ["empire"] },
  { id: 122, kind: "archive", caption: "국권 피탈기 · 안중근", terms: ["안중근", "의거"], events: [] },
  { id: 126, kind: "site", caption: "개항기 · 우정총국", terms: ["우정총국", "갑신정변"], events: [], additionalNotes: ["s5-02"] },
  { id: 129, kind: "site", caption: "서울 탑골공원 팔각정", terms: ["3·1 운동", "탑골공원"], events: ["march-first"] },
  { id: 131, kind: "archive", caption: "일제 강점기 · 대한민국 임시 정부 기념 사진", terms: ["대한민국 임시 정부"], events: ["provisional"], additionalNotes: ["s6-03", "s6-17"] },
  { id: 137, kind: "archive", caption: "독립운동가 · 김원봉", terms: ["김원봉", "의열단", "조선 의용대"], events: [], additionalNotes: ["s6-11"] },
  { id: 138, kind: "archive", caption: "독립운동가 · 홍범도", terms: ["봉오동 전투", "홍범도"], events: ["bongodong"] },
  { id: 139, kind: "archive", caption: "독립운동가 · 김좌진", terms: ["청산리 전투", "김좌진"], events: ["n602-1920"] },
  { id: 156, kind: "site", caption: "광주 · 국립5·18민주묘지 기념탑", terms: ["5·18 민주화 운동", "5·18 기념탑"], events: ["may"] },
];

type SiteLink = {
  name: string;
  slug: string;
  title: string;
  caption: string;
  detail: string;
  notes: string[];
  terms: string[];
  events?: string[];
  matches?: number[];
  kind?: PhotoKind;
};

// Public-institution photos and licensed site photos already indexed for the atlas.
// Use the reviewed picture, not an arbitrary photo or a keyword-only question hit.
const siteLinks: SiteLink[] = [
  { name: "대성동고분군", slug: "daeseong-tombs", title: "김해 대성동 70호 고분 발굴", caption: "금관가야 · 김해", detail: "고분 발굴 현장이다. 대성동 고분군은 금관가야 지배층의 무덤으로 철 생산과 교역을 보여 준다.", notes: ["s1-05","s1-11","s7-16"], terms: ["금관가야","대성동 고분군","가야 고분군"], events: ["n102-250","n716-2023"], matches: [79004,62003] },
  { name: "장군총", slug: "general-tomb", title: "장군총", caption: "고구려 · 중국 지안", detail: "크게 다듬은 돌을 층층이 쌓은 계단식 돌무지무덤이다. 장수왕의 무덤으로 추정된다.", notes: ["s1-04","s1-11"], terms: ["돌무지무덤","장수왕","장군총"], events: ["n111-410","jangsu"], matches: [55003,44005] },
  { name: "충주고구려비", slug: "chungju-stele", title: "충주 고구려비", caption: "고구려 · 충북 충주", detail: "고구려의 남진과 신라와의 관계를 보여 주는 비석이다. 충주에 남아 있다.", notes: ["s1-04"], terms: ["장수왕","충주 고구려비"], events: ["n104-480","jangsu"] },
  { name: "북한산진흥왕순수비", slug: "bukhansan-stele", title: "북한산 신라 진흥왕 순수비", caption: "신라 · 국립중앙박물관 소장", detail: "진흥왕의 한강 유역 진출을 기념한 비석이다. 김정희가 비문의 내용을 고증했다.", notes: ["s1-04","s4-04"], terms: ["진흥왕","북한산 진흥왕 순수비"], events: ["n104-555","silla-hangang"], matches: [44005], kind: "artifact" },
  { name: "석굴암", slug: "seokguram", title: "석굴암 내부와 본존불", caption: "통일 신라 · 경주", detail: "석굴의 내부에 본존불과 부조가 배치돼 있다. 불국사와 함께 세계유산으로 등재되었다.", notes: ["s1-07","s1-13","s7-16"], terms: ["석굴암 본존불","석굴암","석굴암·불국사"], events: ["seokguram","n716-1995"], matches: [68010,63046] },
  { name: "상경용천부", slug: "balhae-capital", title: "상경 용천부 궁성 유적", caption: "발해 · 중국 헤이룽장성", detail: "발해 문왕이 수도로 삼았던 상경 용천부의 궁성 유적이다.", notes: ["s1-09"], terms: ["문왕","상경 용천부"], events: ["n109-755"], matches: [63008] },
  { name: "청해진", slug: "cheonghaejin", title: "완도 청해진 유적", caption: "통일 신라 · 전남 완도", detail: "청해진 유적의 복원된 내성문이다. 장보고가 이곳을 거점으로 해상 교역을 주도했다.", notes: ["s1-07"], terms: ["흥덕왕","청해진","장보고"], events: ["n107-828"] },
  { name: "진도용장성", slug: "yongjang-fortress", title: "진도 용장성 행궁터", caption: "고려 · 전남 진도", detail: "삼별초가 진도를 거점으로 몽골에 항쟁했던 성의 행궁터다.", notes: ["s2-06"], terms: ["삼별초","용장성"], events: ["n206-1270"], matches: [68015,75012] },
  { name: "항파두리", slug: "hangpaduri", title: "제주 항파두리 항몽 유적", caption: "고려 · 제주", detail: "삼별초의 대몽 항쟁이 마지막까지 이어졌던 제주 지역의 유적이다.", notes: ["s2-06"], terms: ["삼별초","항파두리"], events: ["n206-1270"], matches: [66047] },
  { name: "성균관", slug: "seonggyungwan", title: "성균관 대성전", caption: "조선 · 서울 문묘와 성균관", detail: "조선의 최고 교육 기관 성균관에 딸린 대성전이다. 교육과 유교 의례의 관계를 살펴보자.", notes: ["s3-13","s3-15"], terms: ["성균관"], events: ["n313-1398"] },
  { name: "도산서원", slug: "dosan-seowon", title: "안동 도산서원", caption: "조선 · 경북 안동", detail: "이황이 후학을 가르치던 도산서당을 바탕으로 그의 사후 건립된 서원이다.", notes: ["s3-14","s3-15","s7-16"], terms: ["이황","도산서원","서원"], events: ["n716-2019"] },
  { name: "수원화성", slug: "suwon-hwaseong", title: "수원 화성 북동포루", caption: "조선 후기 · 경기도 수원", detail: "정조가 축조한 수원 화성의 방어 시설이다. 정약용의 거중기와 연결해 기억하자.", notes: ["s4-01","s4-04","s7-16"], terms: ["정조","정약용","수원 화성"], events: ["n401-1776","n404-1818","n716-1997-1"] },
  { name: "청주척화비", slug: "anti-appeasement-stele", title: "청주 척화비", caption: "조선 후기 · 충북 청주", detail: "흥선 대원군이 서양 세력과의 통상을 거부하겠다는 뜻을 드러낸 비석이다.", notes: ["s5-01"], terms: ["척화비","신미양요","흥선 대원군"], events: ["n501-1871-1","n501-1871"], matches: [81028], kind: "artifact" },
  { name: "황토현전적", slug: "hwangtohyeon", title: "황토현 전적지 동학혁명 기념탑", caption: "동학 농민 운동 · 전북 정읍", detail: "동학 농민군이 관군에 승리한 황토현 전투를 기리는 기념탑이다.", notes: ["s5-03"], terms: ["황토현 전투","동학 농민 운동"], events: ["n503-1894-2"] },
  { name: "우금치전적", slug: "ugeumchi", title: "우금치 전적지 기념비", caption: "동학 농민 운동 · 충남 공주", detail: "동학 농민군이 일본군과 관군에 패한 우금치 전투를 기리는 비석이다.", notes: ["s5-03"], terms: ["우금치 전투"], events: ["n503-1894-7"] },
  { name: "제중원", slug: "jejoongwon", title: "제중원 옛 모습", caption: "개항기 · 광혜원에서 이름을 바꾼 근대 병원", detail: "1885년 알렌의 건의로 설립된 서양식 병원인 제중원의 옛 사진이다.", notes: ["s5-05"], terms: ["광혜원","제중원"], events: ["n503-1885-2"], matches: [65033,53032], kind: "archive" },
  { name: "배재학당", slug: "paichai-school", title: "배재학당 동관", caption: "개항기 교육 · 서울", detail: "아펜젤러가 세운 배재학당에 남아 있는 건물이다. 근대 교육 기관을 구별해 보자.", notes: ["s5-05"], terms: ["배재학당"], events: [], matches: [49039] },
  { name: "이화학당", slug: "ewha-school", title: "이화학당 학생들", caption: "근대 여성 교육 · 서울", detail: "스크랜턴이 설립한 이화학당의 학생들이 모여 있는 옛 사진이다.", notes: ["s5-05"], terms: ["이화학당"], events: [], kind: "archive" },
  { name: "러시아공사관", slug: "russian-legation", title: "서울 구 러시아공사관 전망탑", caption: "개항기 · 서울 정동", detail: "고종이 아관파천 때 머물렀던 러시아공사관의 남아 있는 전망탑이다.", notes: ["s5-04"], terms: ["아관파천","러시아 공사관"], events: ["n503-1896"] },
  { name: "서대문형무소", slug: "seodaemun-prison", title: "서대문형무소", caption: "일제 강점기 · 서울", detail: "일제가 수많은 독립운동가를 수감했던 형무소의 현재 전경이다.", notes: ["s6-01","s6-03"], terms: ["서대문형무소","3·1 운동"], events: ["march-first"] },
  { name: "옛전남도청", slug: "jeonnam-hall", title: "옛 전남도청", caption: "5·18 민주화 운동 · 광주", detail: "1980년 5·18 민주화 운동 당시 시민군이 마지막까지 항쟁했던 장소이다.", notes: ["s7-11"], terms: ["5·18 민주화 운동","옛 전남도청"], events: ["may"], matches: [80046] },
  { name: "명동성당", slug: "myeongdong-cathedral", title: "서울 명동성당", caption: "대한제국기 · 근대 종교 건축", detail: "고딕 양식으로 지어진 성당으로, 근대 건축과 민주화 운동의 역사에 등장한다.", notes: ["s5-05","s7-12"], terms: ["명동성당","6월 민주 항쟁"], events: ["june"] },
];

type Scope = Pick<SiteLink, "terms" | "events" | "matches">;
function isRelated(scope: Scope, event?: HistoryEvent, group?: string) {
  if (group) return !scope.terms.some(term => comparable(term) === comparable(group));
  return !!event && !scope.events?.includes(event.id) &&
    !scope.terms.some(term => comparable(event.title).includes(comparable(term)));
}

const publicDomainUrl = "https://creativecommons.org/publicdomain/mark/1.0/";
const platePhotos: Record<string, string[]> = plates.photos;
const plateNotes: Record<string, number[]> = plates.notes;

export function reviewedSourcePhotos(
  labels: Map<string, {id: string; title: string}>,
  event?: HistoryEvent,
  group?: string,
): StudySource[] {
  const unitsFor = (notes: string[]) => [...new Set(notes)].flatMap(id => labels.get(id) ?? []);
  const plateSources = plateLinks.flatMap((link): StudySource[] => {
    const assigned = Object.entries(plateNotes).filter(([, ids]) => ids.includes(link.id)).map(([id]) => id);
    const units = unitsFor([...(link.notes ?? assigned), ...(link.additionalNotes ?? [])]);
    if (!units.length) return [];
    const [title, detail, credit, license, source, licenseUrl, exam] = platePhotos[link.id];
    const reference = /^(\d+)회\s+(\d+)번/.exec(exam);
    const matches = [...new Set([...(reference ? [Number(reference[1]) * 1000 + Number(reference[2])] : []), ...link.matches ?? []])];
    return [{
      key: "plate-" + link.id, src: "/history-plates/" + link.id + ".webp",
      title, caption: link.caption, kind: link.kind, noteId: units[0].id, units,
      keywords: link.terms.join(" "), related: isRelated(link, event, group), matches,
      photo: { detail, credit, source, license, licenseUrl: licenseUrl || publicDomainUrl },
    }];
  });
  const siteSources = siteLinks.flatMap((link): StudySource[] => {
    const units = unitsFor(link.notes);
    if (!units.length) return [];
    const photo = sites.find(site => site.name === link.name)!.photos[0];
    return [{
      key: "heritage-" + link.slug, src: "/heritage/" + link.slug + ".jpg",
      title: link.title, caption: link.caption, kind: link.kind ?? "site",
      noteId: units[0].id, units, keywords: link.terms.join(" "),
      related: isRelated(link, event, group), matches: link.matches,
      photo: { detail: link.detail, credit: photo.credit, source: photo.source, license: photo.license,
        licenseUrl: photo.licenseUrl.replace(/^http:/, "https:") || publicDomainUrl },
    }];
  });
  return [...plateSources, ...siteSources];
}
