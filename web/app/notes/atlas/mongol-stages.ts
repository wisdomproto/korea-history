import {ease} from "./goryeo-geometry";

type Pair=[number,number];
type Scene={
  id:"guiju"|"capital"|"transfer"|"cheoin"|"blocks"|"pagoda"|"coast"|"chungju"|"sangju"|"peace"|"restore"|"jindo"|"escape"|"jeju";
  events:string[];
  date:string;
  chapter:string;
  place:string;
  title:string;
  phases:[string,string,string];
  summary:string;
  detail:string;
  people:[string,string][];
  key:string;
  source:[string,string];
  record:string;
  // Scenario parameters for the forces active in this area, not a census.
  // First side is Goryeo (later the allied force), second the opposing force.
  forces?:[Pair,Pair];
  losses?:Pair;
  combat?:Pair;
  resistance?:boolean;
};

const aks="https://encykorea.aks.ac.kr/Article/";
const history="https://contents.history.go.kr/";
export const overview=history+"mobile/kc/view.do?code=kc_age_20&levelId=kc_i200800";
const siege=history+"mobile/kc/view.do?levelId=kc_i201330";
const tripitaka=aks+"E0062710";
const rebels=aks+"E0026605";
const congress=history+"front/hm/view.do?levelId=hm_051_0060";
export const civilianCaptives=206800;
export const stages:Scene[]=[
  {
    id:"guiju",events:["n204-1231"],date:"1231년 9월",chapter:"1차 침입",place:"귀주성",
    title:"박서, 귀주성을 지키다",
    phases:["살리타이, 귀주성을 포위하다","몽골의 공성전에 포차로 응수","박서가 이끈 수비대의 반격"],
    summary:"몽골군이 성벽 아래로 굴을 파고 불을 질렀다. 박서와 주민들은 불길을 잡고 돌을 날려 공격을 막아 냈다.",
    detail:"몽골은 사신 저고여가 피살된 일을 구실로 고려를 침략했다. 압록강을 건넌 몽골군은 철주를 함락하고 귀주성을 에워쌌다. 서북면병마사 박서는 인근의 병력을 모아 성문마다 수비대를 배치했다.",
    people:[["박서","성벽을 나눠 지키고 포차를 동원해 적의 공성 장비를 공격했다."],["김경손","귀주성 남쪽을 맡아 성 밖으로 나가 싸웠다."]],
    key:"1019년 강감찬의 귀주대첩과 1231년 박서의 귀주성 방어",
    record:"귀주성에 합류한 별초군 250여 명과 북문을 공격한 몽골 기병 300명은 각각 일부 부대의 규모다. 땅이 꺼져 몽골군 30여 명이 숨졌다는 기록도 있다. 이 피해는 지도 위 모의 누계에 따로 더하지 않았다.",
    source:["우리역사넷 · 귀주성의 항전",history+"front/nh/view.do?levelId=nh_020_0030_0010_0030_0010_0020"],
    forces:[[7800,18000],[6400,14100]],losses:[1400,3900],combat:[.14,.91]
  },
  {
    id:"capital",events:["n204-1231"],date:"1231년 10~12월",chapter:"1차 침입",place:"개경",
    title:"몽골군이 수도에 다가오다",
    phases:["고려 주력군이 안북부에서 패하다","서경을 지나 개경까지 남진","고려의 화의 요청과 철군"],
    summary:"북쪽의 여러 성이 버티는 사이 몽골군의 주력이 개경을 압박했다. 고려는 사신을 보내 화의를 맺었다.",
    detail:"귀주성의 저항이 계속되는 동안 다른 몽골 부대는 남쪽으로 내려왔다. 고려와 화의한 몽골은 이듬해 초 군대를 거두면서 고려의 내정을 감시할 다루가치를 남겼다.",
    people:[["고종","수도까지 위협받자 몽골군에 사절단을 보냈다."],["살리타이","개경을 압박해 고려 조정과 교섭했다."]],
    key:"첫 침입 뒤 다루가치 설치",record:"다루가치 72명은 몽골이 남긴 관리의 수다. 군인 피해에 더하지 않았다.",
    source:["우리역사넷 · 대몽 항쟁의 시작",overview],
    forces:[[24800,31500],[18900,27600]],losses:[5900,3900],combat:[.02,.65]
  },
  {
    id:"transfer",events:["ganghwa"],date:"1232년 7월",chapter:"강화 천도",place:"강화도",
    title:"바다 건너 강화도로",
    phases:["최우가 천도를 추진하다","고려 조정이 바다를 건너다","강화도에서 장기 항전 준비"],
    summary:"최우는 개경에서 강화도로 수도를 옮겼다. 육지의 백성들에게는 산성이나 섬으로 들어가 적을 피하도록 했다.",
    detail:"바다를 사이에 두고 몽골 기병의 접근을 막을 수 있는 섬이 새 도읍이 됐다. 강화도는 개경과 가깝고 남쪽에서 세곡을 실어 올 수 있는 수로에도 닿아 있었다.",
    people:[["최우","반대 의견을 누르고 강화 천도를 단행한 무신 집권자다."],["고종","강화도에 새 궁궐을 마련하고 조정을 옮겼다."]],
    key:"개경 → 강화도 · 산성 및 해도 입보",record:"왕실 깃발은 조정의 이동을 뜻한다. 천도 행렬의 인원이나 배의 수는 표시하지 않았다.",
    source:["우리역사넷 · 강화 천도",overview]
  },
  {
    id:"cheoin",events:["n204-1232"],date:"1232년 12월",chapter:"2차 침입",place:"처인성",
    title:"처인성에서 쓰러진 살리타이",
    phases:["몽골군이 한강을 넘어 남진","김윤후와 처인부곡민의 저항","살리타이 전사, 몽골군 철수"],
    summary:"김윤후와 처인부곡 주민들이 작은 토성을 지켰다. 성을 공격하던 몽골군 지휘관 살리타이가 화살에 맞아 전사했다.",
    detail:"고려가 수도를 옮기자 몽골은 다시 군대를 보냈다. 광주성에서 저항에 부딪힌 몽골군은 지금의 용인에 있는 처인성을 공격했다. 이 전투의 공으로 처인부곡은 훗날 현으로 승격됐다.",
    people:[["김윤후","승려로 처인성에 들어가 주민들과 싸웠다."],["살리타이","첫 침입에 이어 두 번째 원정을 지휘하다 처인성에서 전사했다."]],
    key:"처인성 · 부곡민 · 살리타이 전사",record:"처인성에 모인 주민의 정확한 수와 살리타이 휘하 병력 규모는 알려져 있지 않다.",
    source:["우리역사넷 · 처인성 전투",siege],
    forces:[[2100,8500],[1670,6400]],losses:[430,2100],combat:[.23,.82]
  },
  {
    id:"blocks",events:["n206-1236"],date:"1236년",chapter:"3차 침입",place:"강화도",
    title:"전란 속에서 다시 새긴 대장경",
    phases:["몽골의 세 번째 침입","강화도에 대장도감을 두다","재조대장경 판각에 착수"],
    summary:"앞선 침입으로 초조대장경이 불탔다. 고려는 불교의 힘으로 외적을 물리치길 기원하며 대장경을 다시 새기기 시작했다.",
    detail:"1235년 몽골군이 재차 국경을 넘었다. 고려는 이듬해 대장경을 다시 만드는 사업에 착수했다. 강화도에 대장도감을, 남해에 분사대장도감을 두었다. 1251년 완성된 경판은 오늘날 합천 해인사에 보관돼 있다.",
    people:[["최우","무신 정권을 이끌며 대장경을 다시 새기는 사업을 지원했다."],["고종","부처의 힘으로 침입을 이겨 내길 기원했다."]],
    key:"초조대장경 소실 → 재조대장경 조판",record:"경판 표식은 대장경 제작 사업을 나타낸다. 판각 작업 중에는 군인 피해를 누적하지 않는다.",
    source:["한국민족문화대백과사전 · 해인사 대장경",tripitaka]
  },
  {
    id:"pagoda",events:["hwangnyongsa-fire"],date:"1238년",chapter:"3차 침입",place:"경주",
    title:"경주까지 번진 전쟁",
    phases:["몽골군이 경상도까지 내려오다","경주 황룡사에 번진 불길","황룡사 9층 목탑 소실"],
    summary:"수도는 섬에 있었지만 전쟁은 경주까지 번졌다. 신라 때 세운 황룡사와 9층 목탑이 이때 불탔다.",
    detail:"황룡사는 신라 진흥왕 때 짓기 시작한 절이다. 선덕 여왕 때 세운 9층 목탑은 주변 나라의 위협을 물리치려는 뜻을 담고 있었다. 몽골의 침입으로 목탑이 사라진 뒤 절터에 기단과 초석 등이 남았다.",
    people:[["당고","세 번째 침입 때 몽골군을 이끌었다."],["선덕 여왕","신라 때 자장의 건의를 받아들여 목탑을 세웠다."]],
    key:"황룡사 9층 목탑 · 신라 때 건립, 몽골 침입 때 소실",record:"전선과 인원은 경상도 방면의 전황을 표현한 모의값이다. 목탑은 이해를 돕기 위한 상상도다.",
    source:["우리역사넷 · 경주 황룡사지",history+"mobile/kc/view.do?levelId=kc_r100050"],
    forces:[[17400,26000],[11600,22100]],losses:[5800,3900],combat:[.05,.85]
  },
  {
    id:"coast",events:["mongol-fourth"],date:"1247년",chapter:"4차 침입",place:"개경",
    title:"강화도 건너편까지 온 기병",
    phases:["아모간이 서북면으로 진격","개경과 연안 일대에 주둔","바다를 사이에 둔 대치"],
    summary:"몽골군이 개경과 강화도 맞은편까지 내려왔다. 강화도의 고려 조정은 육지로 나가라는 요구를 받으며 항전을 이어갔다.",
    detail:"몽골은 고려 국왕이 직접 몽골 조정에 올 것과 도읍을 다시 개경으로 옮길 것을 요구했다. 1247년 아모간의 군대가 서북 지역을 거쳐 개경 일대를 압박했다.",
    people:[["아모간","네 번째 침입을 지휘한 몽골 장수다."],["최우","강화도에서 항전을 계속했다."]],
    key:"몽골의 요구 · 국왕의 친조와 개경 환도",record:"섬과 육지를 구분해 배치했다. 붉은 전선은 몽골군이 활동한 육지 쪽의 개략적인 범위다.",
    source:["우리역사넷 · 몽골과의 전쟁",overview],
    forces:[[16300,21800],[15200,20200]],losses:[1100,1600],combat:[.05,.59]
  },
  {
    id:"chungju",events:["n206-1253"],date:"1253년 10~12월",chapter:"5차 침입",place:"충주성",
    title:"충주성의 70여 일",
    phases:["야굴의 군대가 충주성을 포위","김윤후가 관노의 명부를 태우다","관민이 함께 버텨 포위 해제"],
    summary:"군량이 떨어지자 김윤후는 관노의 명부를 불태우고 신분과 관계없이 공을 보상하겠다고 약속했다. 충주성은 끝내 함락되지 않았다.",
    detail:"처인성 전투로부터 21년 뒤, 김윤후는 충주성의 방호별감이 됐다. 그는 노획한 소와 말도 나눠 주었다. 관노를 비롯한 주민과 병사들이 힘을 모으자 몽골군은 12월에 물러났다.",
    people:[["김윤후","승려였던 처인성 때와 달리 이때는 충주 방어를 맡은 무관이었다."],["야굴","남쪽으로 가는 길목인 충주를 공격한 몽골 지휘관이다."]],
    key:"처인성의 부곡민 · 충주성의 관노",record:"70여 일은 포위가 이어진 기간이다. 화면은 10월부터 12월까지의 공방을 압축했다.",
    source:["한국민족문화대백과사전 · 충주전투",aks+"E0058221"],
    forces:[[10800,28600],[8100,21400]],losses:[2700,7200],combat:[.11,.91]
  },
  {
    id:"sangju",events:["mongol-sangju"],date:"1254년",chapter:"6차 침입",place:"상주",
    title:"상주 산성에서 맞선 사람들",
    phases:["차라대가 충주를 지나 남진","승려 홍지와 주민들의 반격","전국에서 백성 20만여 명 피랍"],
    summary:"차라대의 군대가 남쪽으로 내려오자 홍지와 상주 주민들이 산성에서 맞섰다. 곳곳에서 저항이 이어졌지만 백성들의 피해는 커졌다.",
    detail:"몽골군은 상주에서 저항에 부딪힌 뒤에도 남쪽으로 내려갔다. 고려사에는 1254년 한 해 동안 포로가 된 백성이 20만 6,800여 명에 이르고 사망자는 헤아릴 수 없었다고 전한다.",
    people:[["홍지","황령사 승려로 상주 주민들과 함께 몽골군을 격퇴했다."],["차라대","여섯 번째 침입을 이끌고 수년에 걸쳐 고려를 공격했다."]],
    key:"장기전과 백성의 피해 · 강화론 대두",record:"20만 6,800여 명은 1254년 전국의 피랍 인원이다. 상주 한 전투의 피해나 군인 사상자에 합산하지 않았다.",
    source:["우리역사넷 · 몽골의 침입으로 황폐해진 백성의 삶",history+"front/hm/view.do?levelId=hm_062_0020"],
    forces:[[20500,35400],[12300,28200]],losses:[8200,7200],combat:[.02,.96]
  },
  {
    id:"peace",events:["n206-1259","n206-1258"],date:"1258~1259년",chapter:"강화 교섭",place:"강화도",
    title:"최씨 정권이 무너지고 강화가 성립하다",
    phases:["1258년 최의 피살","1259년 태자 왕전이 몽골로 출발","왕전과 쿠빌라이의 만남"],
    summary:"최씨 무신 정권이 무너지자 전쟁을 끝내자는 주장이 힘을 얻었다. 이듬해 태자 왕전이 몽골로 가면서 양국 사이에 강화가 이루어졌다.",
    detail:"왕전은 몽골의 황위 계승을 다투던 쿠빌라이를 만났다. 전쟁은 일단락됐지만 무신들의 집권은 이어졌고, 조정이 개경으로 돌아가기까지는 11년이 더 걸렸다.",
    people:[["왕전","고종을 대신해 몽골로 간 태자로 훗날 원종이 됐다."],["쿠빌라이","왕전을 맞아들였다. 이후 몽골의 황제 자리에 올랐다."]],
    key:"1258년 최씨 정권 붕괴 → 1259년 강화",record:"화친을 뜻하는 강화(講和)와 섬 이름 강화(江華)를 구분하자. 사절이 북쪽으로 떠나는 방향만 표시했다.",
    source:["우리역사넷 · 고려와 몽골의 강화",history+"mobile/kc/view.do?levelId=kc_o200400"]
  },
  {
    id:"restore",events:["n204-1270"],date:"1270년",chapter:"개경 환도",place:"개경",
    title:"고려 조정, 개경으로 돌아오다",
    phases:["마지막 무신 집권자 임유무 피살","원종이 개경 환도를 추진하다","삼별초 해산 명령"],
    summary:"무신 정권이 끝나고 고려 조정은 강화도에서 개경으로 돌아갔다. 원종은 강화도에 남은 삼별초를 해산하라고 명했다.",
    detail:"최씨 일가의 집권이 끝난 뒤에도 김준과 임연, 임유무 등이 권력을 잡았다. 1270년 임유무가 제거되면서 무신 정권이 끝났다. 개경 환도와 삼별초 해산은 새로운 항쟁의 계기가 됐다.",
    people:[["원종","몽골과 맺은 약속에 따라 개경으로 돌아갔다."],["임유무","개경 환도에 반대했던 마지막 무신 집권자다."]],
    key:"1270년 무신 정권 종식 · 개경 환도",record:"앞선 고려·몽골 전쟁의 군인 피해 누계는 이 장면까지 유지한다. 이후 삼별초 항쟁은 양측을 다시 구분한다.",
    source:["우리역사넷 · 원종",history+"front/kc/printViewPopup.do?levelId=kc_n203300"]
  },
  {
    id:"jindo",events:["n206-1270","n206-1270-1"],date:"1270년 6월",chapter:"삼별초 항쟁",place:"진도",
    title:"배중손, 진도에 새 거점을 세우다",
    phases:["강화도에서 삼별초가 봉기","가족과 물자를 싣고 남쪽으로","진도 용장성에 새 거점 마련"],
    summary:"삼별초는 개경 환도와 해산 명령에 반발했다. 배중손 등은 왕온을 왕으로 세우고 강화도에서 진도로 이동했다.",
    detail:"좌별초·우별초·신의군으로 이뤄진 삼별초는 대몽 항쟁의 주력 부대였다. 이때부터 맞선 두 진영은 삼별초와 고려·몽골 연합군이다. 삼별초는 진도에 근거지를 두고 서남해의 뱃길을 장악했다.",
    people:[["배중손","강화도에서 봉기해 진도로 세력을 옮겼다."],["왕온","삼별초가 왕으로 세운 고려 왕족 승화후다."]],
    key:"삼별초 · 강화도 → 진도 → 제주도",record:"강화도를 출발한 배는 1천여 척이라고 전한다. 가족과 물자를 실은 배가 포함돼 있어 전투함 수로 환산할 수 없다.",
    source:["한국민족문화대백과사전 · 삼별초항쟁",rebels],resistance:true
  },
  {
    id:"escape",events:["n206-1271"],date:"1271년 5월",chapter:"삼별초 항쟁",place:"진도",
    title:"진도가 무너지자 제주도로",
    phases:["여몽 연합군이 진도를 기습","용장성 함락, 배중손 전사","김통정이 남은 병력을 이끌고 제주로"],
    summary:"고려와 몽골의 연합군이 진도에 상륙했다. 배중손과 왕온이 죽고, 김통정은 남은 세력과 함께 제주도로 향했다.",
    detail:"김방경과 흔도, 홍다구가 이끄는 연합군이 예상 밖의 방향에서 공격해 오자 진도의 지휘부가 무너졌다. 김통정은 제주도에 방어 거점을 마련해 항쟁을 이어 갔다.",
    people:[["김방경","고려군을 지휘해 몽골군과 함께 진도를 공격했다."],["김통정","진도에서 빠져나와 제주도에서 항전을 이끌었다."]],
    key:"진도 용장성 · 배중손 → 제주 항파두리성 · 김통정",record:"진도에서 제주로 이동한 병력과 연합군의 병력은 전투 재현을 위한 모의값이다.",
    source:["우리역사넷 · 삼별초의 대몽 항쟁",congress],resistance:true,
    forces:[[7400,4800],[6710,2700]],losses:[690,970],combat:[.05,.56]
  },
  {
    id:"jeju",events:["n206-1273"],date:"1273년",chapter:"삼별초 항쟁",place:"제주도",
    title:"항파두리성에서 끝난 항쟁",
    phases:["연합군 함대가 제주에 접근","상륙한 부대가 항파두리성을 공격","삼별초의 항쟁이 끝나다"],
    summary:"김통정의 삼별초가 제주도에서 버텼지만 고려·몽골 연합군이 상륙해 마지막 거점을 무너뜨렸다.",
    detail:"삼별초는 제주도에서 전라도와 경상도 연안으로 나아가 세곡을 운반하는 배를 공격했다. 1273년 연합군의 공세로 항파두리성이 함락되면서 3년간의 항쟁이 끝났다.",
    people:[["김통정","제주도에 방어 시설을 쌓고 항쟁을 이어 갔다."],["김방경","흔도와 홍다구 등과 함께 제주 공격을 지휘했다."]],
    key:"1273년 삼별초 진압 · 이후 탐라총관부 설치",record:"제주 공격에 동원된 연합군은 병선 160척과 병력 1만 명으로 전한다. 포로가 된 1,300여 명은 사상자 수에서 제외했다.",
    source:["한국민족문화대백과사전 · 삼별초항쟁",rebels],resistance:true,
    forces:[[10000,2700],[9160,0]],losses:[840,1100],combat:[.28,.93]
  }
];

export function mongolSceneFor(event:string|undefined,requested:number) {
  if(!event)return -1;
  if(stages[requested]?.events.includes(event))return requested;
  return stages.findIndex(s=>s.events.includes(event));
}
export function mongolCounters(index:number,t:number,travel=1){
  const {forces,losses,combat,resistance}=stages[index];
  const p=combat?ease(t,...combat):0;
  return [0,1].map(side=>{
    let loss=0;
    for(const s of stages.slice(0,index))if(s.resistance===resistance)loss+=s.losses?.[side]??0;
    const previous=stages[index-1]?.forces?.[1][side];
    const strength=forces ? Math.round(travel<1&&previous!==undefined
      ? previous+(forces[0][side]-previous)*ease(travel)
      : forces[0][side]*(1-p)+forces[1][side]*p) : undefined;
    return {strength,loss:loss+Math.round((losses?.[side]??0)*p)};
  });
}
