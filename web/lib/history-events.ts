import { atlasPlace, type PlaceKey } from "./atlas-places";
import { NOTE_CHRONOLOGY } from "./note-chronology";

export const HISTORY_PERIODS = ["선사·고조선", "삼국", "남북국", "고려", "조선 전기", "조선 후기", "근대", "현대"] as const;
export type HistoryPeriod = typeof HISTORY_PERIODS[number];
export type HistoryTopic = "정치·제도" | "전쟁·외교" | "경제·사회" | "문화";
export interface HistoryPlace { label: string; lon: number; lat: number; }
export interface HistoryEvent {
  id: string;
  year: number;
  /** When present, year is an anchor for sorting and the map, not an exact date. */
  dateLabel?: string;
  period: HistoryPeriod;
  topic: HistoryTopic;
  title: string;
  summary: string;
  notes: string[];
  keywords: string[];
  place?: HistoryPlace;
  routes?: { label: string; color: string; points: HistoryPlace[] }[];
}
const loc = (label: string, lon: number, lat: number): HistoryPlace => ({label,lon,lat});
const seoul = loc("한양(서울)",126.98,37.57), gaegyeong=loc("개경",126.55,37.97), gyeongju=loc("경주",129.22,35.86), pyongyang=loc("평양",125.75,39.03);
const make = (id:string,year:number,period:HistoryPeriod,topic:HistoryTopic,title:string,summary:string,notes:string[],keywords:string[],place?:HistoryPlace):HistoryEvent => ({id,year,period,topic,title,summary,notes,keywords,place});
const featured: HistoryEvent[] = [
  make("neolithic",-8000,"선사·고조선","경제·사회","신석기 시대의 생활 (시작 연대는 기원전 8000년경)","간석기와 토기를 사용하고 농경·정착 생활이 시작되었다. 대표 유적으로 서울 암사동과 부산 동삼동 패총이 있다.",["s1-01"],["신석기","빗살무늬 토기","간석기"],loc("암사동 유적",127.13,37.56)),
  make("bronze",-2000,"선사·고조선","문화","청동기 문화 (기원전 2000년경 이후)","청동 무기와 의례 도구, 민무늬 토기 및 고인돌이 나타났다. 농업 생산이 확대되고 계층 분화가 이루어졌다.",["s1-01","s1-03"],["청동기","고인돌","비파형 동검"],loc("화순 고인돌 유적",126.87,34.96)),
  make("iron",-300,"선사·고조선","경제·사회","철기 문화 (기원전 수세기)","철제 농기구와 무기가 널리 보급되었다. 세형 동검과 중국계 화폐 등은 교류의 단서가 된다.",["s1-01","s1-02","s1-03"],["철기","세형 동검","철제 농기구"]),
  make("wiman",-194,"선사·고조선","정치·제도","위만의 집권","고조선에서 위만이 준왕을 몰아내고 집권했다. 철기 문화를 기반으로 중계 무역을 발전시켰다.",["s1-03"],["위만조선","중계 무역"]),
  make("jomon",-108,"선사·고조선","전쟁·외교","고조선의 멸망","한 무제의 침략으로 고조선이 멸망하고 한 군현이 설치되었다.",["s1-03"],["고조선","한 무제"],pyongyang),
  make("goguryeo",-37,"삼국","정치·제도","고구려 건국","전통적인 건국 연대는 기원전 37년이다. 주몽이 졸본을 기반으로 나라를 세웠다.",["s1-04","s1-02"],["주몽","고구려"],loc("졸본 일대",125.37,41.27)),
  make("baekje",-18,"삼국","정치·제도","백제 건국","온조가 한강 유역을 기반으로 세운 백제의 전통적인 건국 연대이다.",["s1-04"],["온조","백제"],loc("한강 유역",127.12,37.52)),
  make("gwanggaeto",391,"삼국","전쟁·외교","광개토 대왕 즉위","고구려가 만주와 한반도 북부로 세력을 넓혔으며 신라의 왜군 격퇴를 지원했다.",["s1-04","s2-01"],["광개토 대왕","광개토대왕"],loc("국내성(지안)",126.19,41.13)),
  make("jangsu",427,"삼국","정치·제도","장수왕의 평양 천도","평양으로 수도를 옮기고 남진을 추진했다. 475년 백제 한성을 함락하였다.",["s1-04","s2-01"],["장수왕","평양 천도"],pyongyang),
  make("silla-hangang",553,"삼국","전쟁·외교","신라의 한강 유역 장악","진흥왕 시기의 영토 확장으로 한강 유역을 차지하고 중국과 직접 교류할 수 있게 되었다.",["s1-04","s2-01"],["진흥왕","한강 유역"],loc("한강 유역",127.02,37.54)),
  make("salsu",612,"삼국","전쟁·외교","살수 대첩","을지문덕이 수의 대군을 물리쳤다. 고구려 수 전쟁의 주요 승리이다.",["s2-01"],["살수 대첩","을지문덕"],loc("청천강 일대(비정)",125.78,39.64)),
  make("hwangsan",660,"삼국","전쟁·외교","황산벌 전투","계백의 백제군이 김유신의 신라군과 싸웠다. 나당 연합군의 공격으로 사비성이 함락되었다.",["s2-01"],["황산벌","계백","백제 멸망"],loc("논산 황산벌 일대",127.13,36.21)),
  make("silla-unification",676,"남북국","전쟁·외교","기벌포 전투와 나당 전쟁 종결","신라는 매소성과 기벌포 전투 등을 거쳐 당의 군사 세력을 한반도에서 물리쳤다.",["s2-01","s1-07"],["나당 전쟁","기벌포","매소성"],loc("금강 하구 일대",126.71,36.02)),
  make("balhae",698,"남북국","정치·제도","발해 건국","대조영이 동모산 일대에서 발해를 건국했다. 한반도 북부와 만주 일대로 세력을 확대하였다.",["s1-09"],["대조영","발해"]),
  make("seokguram",751,"남북국","문화","석굴암·불국사 조성","경덕왕 때 김대성이 불국사와 석굴암 조성을 시작한 것으로 전해진다.",["s1-12","s1-13","s1-07"],["석굴암","불국사","다보탑"],loc("토함산",129.35,35.79)),
  make("goryeo",918,"고려","정치·제도","고려 건국","왕건이 궁예를 몰아내고 고려를 세웠으며 이듬해 송악으로 도읍을 옮겼다.",["s2-02","s2-03"],["왕건","고려 건국"],gaegyeong),
  make("goryeo-unification",936,"고려","전쟁·외교","후삼국 통일","신라의 항복을 받은 고려가 후백제를 물리쳐 후삼국을 통일했다.",["s2-02"],["후삼국 통일","왕건"],loc("일리천 전투 일대",128.38,36.13)),
  make("seohee",993,"고려","전쟁·외교","서희의 외교 담판","거란의 첫 침입 때 서희가 외교 교섭을 통해 강동 6주 확보의 기반을 마련했다.",["s2-03"],["서희","강동 6주","거란"],loc("청천강 하류",125.76,39.60)),
  make("guiju",1019,"고려","전쟁·외교","귀주 대첩","강감찬이 거란의 제3차 침입군을 크게 격파했다.",["s2-03"],["귀주 대첩","강감찬"],loc("귀주(구성) 일대",125.18,39.97)),
  make("myocheong",1135,"고려","정치·제도","묘청의 서경 천도 운동","서경 천도를 추진하던 묘청 세력이 개경 중심 세력과 대립하여 봉기했으나 김부식에게 진압되었다.",["s2-05","s2-03"],["묘청","서경 천도"],pyongyang),
  make("military",1170,"고려","정치·제도","무신 정변","정중부·이의방 등이 정변을 일으키고 무신 집권기가 시작되었다.",["s2-06"],["무신 정변","정중부"],gaegyeong),
  make("ganghwa",1232,"고려","전쟁·외교","강화 천도","몽골 침입에 대응해 고려 조정이 강화도로 옮겨 장기 항전을 이어갔다.",["s2-06"],["강화 천도","몽골"],loc("강화도",126.44,37.75)),
  make("hwangnyongsa-fire",1238,"고려","문화","몽골의 침입과 황룡사 소실","3차 침입 때 몽골군이 경주까지 내려와 황룡사와 9층 목탑이 불탔다.",["s2-06"],["황룡사 9층 목탑","몽골의 침입"],loc("경주 황룡사지",129.23,35.84)),
  make("mongol-fourth",1247,"고려","전쟁·외교","몽골의 4차 침입","아모간이 이끄는 몽골군이 개경과 강화도 맞은편까지 진출했다.",["s2-06"],["아모간","몽골의 4차 침입"],gaegyeong),
  make("mongol-sangju",1254,"고려","전쟁·외교","몽골의 6차 침입과 상주 산성 전투","차라대가 이끄는 몽골군에 맞서 승려 홍지와 상주 주민들이 산성에서 항전했다.",["s2-06"],["차라대","홍지","상주 산성"],loc("상주 백화산 일대",127.9,36.28)),
  make("wihwa",1388,"고려","정치·제도","위화도 회군","요동 정벌에 나선 이성계가 압록강의 위화도에서 회군하면서 정치적 주도권을 장악했다.",["s3-01"],["위화도 회군","이성계"],loc("위화도",124.43,40.12)),
  make("joseon",1392,"조선 전기","정치·제도","조선 건국","이성계가 조선을 건국하고 1394년 한양으로 도읍을 옮겼다.",["s3-01","s3-02"],["조선 건국","태조","정도전"],seoul),
  make("hangeul",1446,"조선 전기","문화","훈민정음 반포","세종 때 만들어진 훈민정음이 반포되어 백성이 문자를 익히고 쓰기 쉽게 하였다.",["s3-02","s3-15"],["훈민정음","세종"],seoul),
  make("gyeongguk",1485,"조선 전기","정치·제도","경국대전 완성","성종 때 조선의 기본 통치 법전인 경국대전이 완성되어 시행되었다.",["s3-02","s3-04"],["경국대전","성종"],seoul),
  make("imjin",1592,"조선 전기","전쟁·외교","임진왜란 발발","일본군이 부산에 상륙해 한양과 평양 방면으로 북상했다. 조선 수군과 의병이 항전하였다.",["s3-08"],["임진왜란","선조","의병"],loc("부산포",129.04,35.10)),
  make("hansan",1592,"조선 전기","전쟁·외교","한산도 대첩","이순신의 조선 수군이 견내량의 일본 수군을 한산도 앞바다로 유인하여 큰 승리를 거두었다.",["s3-08"],["한산도","학익진","이순신"],loc("한산도 앞바다",128.43,34.81)),
  make("pyongyang-recovery",1593,"조선 전기","전쟁·외교","평양성 탈환","조명 연합군이 평양성을 탈환했다. 이어 권율의 행주 대첩 등으로 일본군이 남쪽으로 물러나는 흐름이 형성되었다.",["s3-08"],["평양성 탈환","이여송","행주 대첩"],pyongyang),
  make("myeongnyang",1597,"조선 전기","전쟁·외교","정유재란과 명량 대첩","강화 교섭이 결렬되면서 일본군이 다시 침략했다. 이순신의 수군은 명량의 물살을 활용해 일본 수군을 막았다.",["s3-08"],["정유재란","명량 대첩","이순신"],loc("명량 해협",126.30,34.57)),
  make("noryang",1598,"조선 전기","전쟁·외교","노량 해전과 전쟁 종결","조명 연합 수군이 퇴각하던 일본 수군과 싸웠다. 이순신이 전사했으며 임진왜란이 끝났다.",["s3-08"],["노량 해전","이순신","정유재란"],loc("노량 해협",127.87,34.94)),
  make("daedong",1608,"조선 후기","경제·사회","대동법 시행","광해군 때 경기도에서 시작해 공납을 토지 결수에 따라 쌀·포·동전 등으로 납부하도록 하였다.",["s3-11"],["대동법","공인","선혜청"],seoul),
  make("byungja",1636,"조선 후기","전쟁·외교","병자호란","청군의 침입으로 인조가 남한산성에서 항전했으며 이듬해 삼전도에서 항복했다.",["s3-09"],["병자호란","남한산성","삼전도"],loc("남한산성",127.18,37.48)),
  make("gyunyeok",1750,"조선 후기","경제·사회","균역법 시행","영조가 군포 부담을 줄이기 위해 군포를 2필에서 1필로 줄였다.",["s3-11","s4-01"],["균역법","영조"],seoul),
  make("hwaseong",1796,"조선 후기","문화","수원 화성 완공","정조의 정책에 따라 축조된 수원 화성은 새로운 축성 기술과 당대의 실학 지식을 보여 준다.",["s4-01","s4-05"],["수원 화성","정조","거중기"],loc("수원 화성",127.01,37.28)),
  make("imsl",1862,"조선 후기","경제·사회","임술 농민 봉기","진주에서 삼정의 문란에 저항한 농민 봉기가 일어나 전국으로 확산되었다.",["s4-02","s4-01"],["임술 농민 봉기","삼정의 문란","유계춘"],loc("진주",128.08,35.18)),
  make("ganghwa-treaty",1876,"근대","전쟁·외교","강화도 조약","운요호 사건 이후 조선이 일본과 불평등 조약을 체결하고 부산 외 두 항구를 개항하게 되었다.",["s5-01"],["강화도 조약","조일 수호 조규"],loc("강화도",126.49,37.75)),
  make("gapsin",1884,"근대","정치·제도","갑신정변","급진 개화파가 우정총국 개국 축하연을 계기로 정변을 일으켰으나 청군의 개입으로 실패했다.",["s5-02"],["갑신정변","우정총국","14개조 정강"],seoul),
  make("donghak",1894,"근대","경제·사회","동학 농민 운동과 황토현 전투","고부 봉기를 거쳐 농민군이 황토현과 황룡촌 등에서 승리했다. 이후 전주 화약과 집강소 운영이 이어졌다.",["s5-03"],["동학 농민 운동","황토현","전주 화약","집강소"],loc("황토현",126.84,35.66)),
  make("gabo",1894,"근대","정치·제도","제1차 갑오개혁","군국기무처를 중심으로 신분제 폐지, 과거제 폐지 등을 추진하였다.",["s5-03"],["갑오개혁","군국기무처"],seoul),
  make("empire",1897,"근대","정치·제도","대한제국 수립","고종이 환구단에서 황제에 즉위하고 대한제국을 선포하였다.",["s5-04"],["대한제국","환구단","광무개혁"],seoul),
  make("eulsa",1905,"근대","전쟁·외교","을사늑약","일제가 한국의 외교권을 빼앗고 통감부 설치의 근거를 마련했다.",["s5-04"],["을사늑약","통감부"],seoul),
  make("national-debt",1907,"근대","경제·사회","국채 보상 운동","대구에서 시작된 국채 보상 운동은 일본에 진 국채를 국민의 힘으로 갚으려 한 운동이었다.",["s5-04"],["국채 보상 운동","서상돈","김광제"],loc("대구",128.60,35.87)),
  make("march-first",1919,"근대","정치·제도","3·1 운동","독립 선언과 만세 시위가 전국으로 확산되었고 대한민국 임시 정부 수립의 계기가 되었다.",["s6-03"],["3·1 운동","민족 자결주의","독립 선언"],loc("탑골공원",126.99,37.57)),
  make("provisional",1919,"근대","정치·제도","대한민국 임시 정부 수립","여러 임시 정부가 상하이를 중심으로 통합되어 독립운동을 이어갔다.",["s6-03","s6-17"],["대한민국 임시 정부","상하이"]),
  make("bongodong",1920,"근대","전쟁·외교","봉오동 전투","홍범도 등이 이끈 독립군이 봉오동에서 일본군을 격파했다.",["s6-10"],["봉오동 전투","홍범도"]),
  make("gwangju",1929,"근대","정치·제도","광주 학생 항일 운동","나주역 사건을 계기로 광주에서 시작되어 전국으로 확산된 학생 독립운동이다.",["s6-07"],["광주 학생 항일 운동","나주역"],loc("광주",126.85,35.15)),
  make("liberation",1945,"현대","정치·제도","8·15 광복","일본의 패전으로 해방을 맞았다. 한반도에는 미·소 군정이 들어섰다.",["s7-01"],["8·15 광복","광복","미군정"],seoul),
  make("election",1948,"현대","정치·제도","5·10 총선거","제헌 국회의원을 선출하기 위해 총선거가 실시되었고 이후 헌법 제정과 정부 수립으로 이어졌다.",["s7-04","s7-05"],["5·10 총선거","제헌 국회"],seoul),
  make("korean-war",1950,"현대","전쟁·외교","6·25 전쟁 발발","북한군이 남침하면서 전쟁이 시작되었다. 낙동강 방어선과 인천 상륙 작전 등을 거쳐 1953년 정전 협정이 체결되었다.",["s7-06"],["6·25 전쟁","북한군의 남침","북한의 남침"],atlasPlace("삼팔선")),
  make("april",1960,"현대","정치·제도","4·19 혁명","3·15 부정 선거에 대한 시민·학생의 저항으로 이승만 대통령이 하야하였다.",["s7-07","s7-08"],["4·19 혁명"],atlasPlace("서울")),
  make("may",1980,"현대","정치·제도","5·18 민주화 운동","광주 시민들이 신군부의 비상계엄 확대와 폭력적 진압에 맞서 민주화를 요구하였다.",["s7-11"],["5·18 민주화 운동","시민군"],loc("광주 금남로",126.92,35.15)),
  make("june",1987,"현대","정치·제도","6월 민주 항쟁","대통령 직선제 개헌을 요구하는 민주화 운동이 전국에서 전개되어 6·29 선언이 발표되었다.",["s7-12"],["6월 민주 항쟁","직선제 요구"],seoul),
  make("summit",2000,"현대","전쟁·외교","제1차 남북 정상 회담","평양에서 남북 정상이 만나 6·15 남북 공동 선언을 발표했다.",["s7-14"],["6·15 남북 공동 선언","남북 정상 회담"],pyongyang),
];
const invasion=featured.find(e=>e.id==="imjin")!;
invasion.routes=[{label:"일본군 진격 방향",color:"#b5483a",points:[loc("부산",129.04,35.10),loc("충주",127.93,36.99),seoul,gaegyeong,pyongyang]},{label:"선조 피란 방향",color:"#a87925",points:[seoul,gaegyeong,pyongyang,loc("의주",124.54,40.20)]}];
const hansan=featured.find(e=>e.id==="hansan")!;
hansan.routes=[{label:"견내량에서 한산도 앞바다",color:"#087d75",points:[loc("견내량",128.46,34.88),loc("한산도 앞바다",128.43,34.81)]}];
const shared: Record<string, string[]> = {
  salsu: ["s1-04"], hwangsan: ["s1-04","s1-07"], "silla-unification": ["s1-04"],
  jangsu: ["s1-11"], goryeo: ["s1-08","s2-07","s2-08"], "goryeo-unification": ["s1-08","s2-03"],
  seohee: ["s2-04"], guiju: ["s2-04"], military: ["s2-09","s2-11","s2-03"], ganghwa: ["s2-04"],
  wihwa: ["s3-02","s3-10","s3-20"], joseon: ["s2-03","s3-03","s3-06","s3-10"], gyeongguk: ["s3-12"], imjin: ["s3-06","s3-16"], daedong: ["s3-09","s4-02"],
  gyunyeok: ["s3-06","s4-02"], "ganghwa-treaty": ["s5-02"], gapsin: ["s5-03","s5-05"],
  "march-first": ["s6-01","s6-02","s6-04","s6-06","s6-07","s6-16","s6-17"],
  bongodong: ["s6-02"], election: ["s7-02"],
  provisional: ["s6-04"], gwangju: ["s6-06","s6-08","s6-09"],
  liberation: ["s7-03","s6-12"], "korean-war": ["s7-05"], summit: ["s7-13"], june:["s7-11"],
};
const sites: Record<string, PlaceKey> = {
  goryeo: "철원", joseon: "개경", liberation: "서울", election: "서울", june: "서울",
  balhae: "동모산", provisional: "상하이", bongodong: "봉오동", "goryeo-unification": "구미",
};
const labels: Record<string,string> = { neolithic: "기원전 8000년경", bronze: "기원전 2000년경", iron: "기원전 수세기" };
for (const e of featured) {
  if (shared[e.id]) e.notes.push(...shared[e.id]);
  if (sites[e.id]) e.place = atlasPlace(sites[e.id]);
  if (labels[e.id]) e.dateLabel = labels[e.id];
}

function era(year: number, id: string): HistoryPeriod {
  if (year < -57) return "선사·고조선";
  if (year < 676) return "삼국";
  if (year < 918 || id === "n109-926") return "남북국";
  if (year < 1392) return "고려";
  if (year < 1600) return "조선 전기";
  if (year < 1863) return "조선 후기";
  if (year < 1945 || id === "n612-1945" || id === "n612-1945-1" || id === "n701-1945" || id === "n701-1945-1") return "근대";
  return "현대";
}

// Insert the original deep links in chronological order among events of the same year.
const after: Record<string,string> = {
  wihwa: "n301-1388", joseon: "n301-1392", donghak: "n503-1894-1", gabo: "n503-1894-5",
  empire: "n504-1897", "march-first": "n603-1919-1", provisional: "n603-1919-2",
  gwangju: "n606-1929", liberation: "n701-1945-1", election: "n704-1948-4",
  april: "n707-1960", may: "n711-1980-1", june: "n712-1987-2",
};
// These sites represent the areas associated with the early states. The
// historical state name is needed on the map alongside the modern locator.
const earlyStatePlaceLabels: Record<string, string> = {
  "n102-1": "부여 · 쑹화강 유역",
  "goguryeo": "고구려 · 졸본 일대",
  "n102-1-1": "고구려 · 국내성(지안)",
  "n102-3": "고구려 · 국내성(지안)",
  "n102-1-2": "옥저 · 함흥 일대",
  "n102-1-3": "동예 · 강원 북부 해안",
  "n102-1-4": "마한 · 익산 일대",
  "n102-250": "변한·금관가야 · 김해",
};
function combineEvents() {
  const result = featured.filter(e => !after[e.id]);
  const insert = new Map(featured.map(e => [after[e.id], e]));
  for (const [id,year,title,topic,site,links,terms,dateLabel] of NOTE_CHRONOLOGY) {
    const keywords = terms ? terms.split(",") : [title];
    result.push({id, year, dateLabel, title, topic, notes: links.split(" "), period: era(year,id),
      place: site ? atlasPlace(site) : undefined, keywords, summary: ""});
    const next = insert.get(id);
    if (next) result.push(next);
  }
  return result.map(event => event.place && earlyStatePlaceLabels[event.id]
    ? {...event, place: {...event.place, label: earlyStatePlaceLabels[event.id]}}
    : event).sort((a,b) => a.year-b.year);
}
export const HISTORY_EVENTS = combineEvents();
export function eventDate(event: HistoryEvent) { return event.dateLabel ?? formatHistoryYear(event.year); }
export function formatHistoryYear(year:number) {return year<0?`기원전 ${Math.abs(year)}년`:`${year}년`;}
