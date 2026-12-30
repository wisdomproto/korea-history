type Pair = [number, number]; // 고려, 거란
type Scene = {
  id: "anyung" | "talks" | "defense" | "tongju" | "capital" | "rescue" | "ambush" | "scorched" | "guiju";
  invasion: 1 | 2 | 3;
  event: string;
  date: string;
  place: string;
  title: string;
  phases: [string, string, string];
  summary: string;
  detail: string;
  people: [string, string][];
  key: string;
  reference: [string, string];
  // Changes within a scene are for playback only, not historical headcounts.
  losses: Pair;
  available?: Pair;
  combat: Pair;
};

const history = "https://contents.history.go.kr/front/";
const encyclopedia = "https://encykorea.aks.ac.kr/Article/";
export const overview = history + "kc/printViewPopup.do?levelId=kc_i200300";
const gangGamchan = history + "hm/view.do?levelId=hm_048_0030";
const guiju = "https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_i200400";
export const stages: Scene[] = [
  {
    id:"anyung", invasion:1, event:"seohee", date:"993년 10월", place:"안융진",
    title:"청천강에서 멈춘 거란군",
    phases:["소손녕, 봉산을 함락하다","청천강을 넘어 안융진 공격","대도수가 남진을 막다"],
    summary:"봉산을 잃은 고려가 안융진을 지켰다. 소손녕의 진격이 멈추자 서희는 협상에 나섰다.",
    detail:"송과 맞서던 거란은 고려와 송의 관계를 끊으려 했다. 고려 조정에서는 서경 이북을 내주자는 의견도 나왔지만, 서희는 싸워 보지도 않고 땅부터 내줄 수는 없다고 맞섰다.",
    people:[["대도수","안융진을 공격한 거란군을 물리쳤다."],["소손녕","봉산을 빼앗고 고려에 항복을 요구했다."]],
    key:"1차 침입 → 서희의 담판", reference:["한국민족문화대백과사전 · 안융진",encyclopedia+"E0034935"],
    losses:[2200,3400], combat:[.06,.85]
  },
  {
    id:"talks", invasion:1, event:"seohee", date:"993년", place:"강동 6주",
    title:"서희, 강동 6주의 길을 열다",
    phases:["거란이 고구려 옛 땅을 요구하다","서희, 고구려 계승을 내세우다","이듬해부터 강동 6주에 축성"],
    summary:"서희는 여진이 길을 막아 거란과 교류하기 어렵다고 설득했다. 고려는 압록강 동쪽에 성을 쌓기 시작했다.",
    detail:"소손녕이 고려의 영토를 문제 삼자 서희는 나라 이름도 고려이고 옛 고구려의 평양을 서경으로 삼았다고 반박했다. 거란군이 물러난 뒤 고려는 흥화진·용주·철주·통주·곽주·귀주를 차례로 거점으로 삼았다.",
    people:[["서희","고구려 계승 의식과 교통로 확보를 협상의 근거로 삼았다."],["소손녕","고려가 거란과 외교 관계를 맺기로 하자 군사를 물렸다."]],
    key:"고구려 계승 의식 · 강동 6주", reference:["한국민족문화대백과사전 · 강동육주",encyclopedia+"E0001049"],
    losses:[0,0], combat:[0,1]
  },
  {
    id:"defense", invasion:2, event:"n203-1010", date:"1010년 11월", place:"흥화진",
    title:"양규, 국경의 첫 관문을 지키다",
    phases:["거란 성종이 압록강을 건너다","흥화진 포위와 항복 요구","양규가 버티자 거란군 우회"],
    summary:"거란 성종이 강조의 정변을 구실로 직접 군사를 이끌었다. 흥화진을 뚫지 못하자 병력을 나눠 남진했다.",
    detail:"강조가 목종을 폐위하고 현종을 세운 이듬해였다. 거란은 국경의 요새 흥화진을 포위했지만 양규 등은 거듭된 항복 요구를 거부했다. 거란군은 일부를 남겨 두고 통주로 향했다.",
    people:[["양규","압록강을 건너온 거란군에 맞서 흥화진을 지켰다."],["거란 성종","강조를 벌하겠다는 명분으로 두 번째 침입을 지휘했다."]],
    key:"강조의 정변 · 거란 성종의 친정", reference:["우리역사넷 · 거란의 2차 침입과 양규의 활약",history+"hm/view.do?levelId=hm_048_0050"],
    losses:[1700,5800], available:[298300,394200], combat:[.16,.8]
  },
  {
    id:"tongju", invasion:2, event:"n203-1010", date:"1010년 11월", place:"통주",
    title:"통주 들판에서 무너진 주력군",
    phases:["강조, 삼수채에 진을 치다","거란 기병이 고려의 진을 기습","강조 생포, 통주성은 사수"],
    summary:"들판에서 싸우던 고려군이 흩어지고 강조가 붙잡혔다. 통주성 수비대는 성문을 열지 않았다.",
    detail:"고려군은 처음에는 칼날을 단 수레인 검차로 공격을 막았다. 그러나 삼수채가 기습을 받아 야전군이 무너졌다. 통주성을 끝내 빼앗지 못한 거란은 후방의 위협을 남겨 둔 채 수도로 향했다.",
    people:[["강조","통주에 주력을 모았으나 삼수채 전투에서 붙잡혔다."],["야율분노","삼수채의 고려군을 급습해 승기를 잡았다."]],
    key:"삼수채 패전 · 통주성 방어", reference:["한국민족문화대백과사전 · 통주전투",encyclopedia+"E0059419"],
    losses:[38600,7400], available:[171000,386800], combat:[.22,.91]
  },
  {
    id:"capital", invasion:2, event:"n203-1011", date:"1011년 1월", place:"개경",
    title:"개경 함락과 현종의 피란",
    phases:["서경을 우회해 개경으로","현종이 나주로 피란하다","개경 함락과 강화 교섭"],
    summary:"거란군이 서경을 지나 수도까지 밀고 왔다. 현종은 남쪽으로 피란하고, 거란군은 개경을 불태웠다.",
    detail:"강감찬은 항복 대신 일단 피란해 다시 싸울 기회를 찾자고 건의했다. 현종은 나주까지 내려갔다. 고려가 국왕이 직접 거란에 가겠다는 조건으로 강화를 청하자 거란군은 철수하기 시작했다.",
    people:[["현종","수도에서 벗어나 조정을 유지하고 철군을 교섭했다."],["거란 성종","개경에 입성했지만 고려 국왕의 항복을 받지 못했다."]],
    key:"개경 함락 · 나주 피란 · 친조 약속", reference:["우리역사넷 · 거란의 2차 침입과 양규의 활약",history+"hm/view.do?levelId=hm_048_0050"],
    losses:[12400,14900], available:[158600,371900], combat:[.04,.88]
  },
  {
    id:"rescue", invasion:2, event:"n203-1011", date:"1011년 1월", place:"귀주 일대",
    title:"양규와 김숙흥, 퇴각로를 치다",
    phases:["개경에서 북쪽으로 철군","고려군, 퇴각하는 적을 기습","포로가 된 백성 3만여 명 구출"],
    summary:"북쪽 성을 지키던 고려군이 거란군의 퇴각로를 잇달아 공격했다. 양규와 김숙흥은 마지막 전투에서 전사했다.",
    detail:"이미 곽주를 되찾은 양규는 귀주 쪽으로 물러나는 적을 노렸다. 한 달 사이에 일곱 차례 싸워 붙잡혀 가던 백성 3만여 명을 구했다고 전한다. 이들은 군인 사상자에 포함하지 않았다.",
    people:[["양규","곽주를 탈환한 뒤 퇴각로에서 포로를 구했다."],["김숙흥","귀주별장으로 양규와 함께 마지막까지 싸웠다."]],
    key:"강동 6주가 반격의 거점", reference:["한국민족문화대백과사전 · 양규",encyclopedia+"E0035425"],
    losses:[4900,19300], available:[174000,352600], combat:[.23,.96]
  },
  {
    id:"ambush", invasion:3, event:"n203-1018", date:"1018년 12월", place:"흥화진",
    title:"흥화진, 물길을 터뜨리다",
    phases:["삼교천 상류를 막고 기병 매복","거란군이 건널 때 물길을 열다","기병 1만 2천 명이 덮치다"],
    summary:"강감찬은 흥화진 동쪽 냇물을 소가죽으로 막았다. 물살에 적의 대열이 흐트러지자 매복한 기병이 뛰쳐나왔다.",
    detail:"고려가 국왕의 친조와 강동 6주 반환 요구에 응하지 않자 거란은 소배압을 보냈다. 강감찬은 부원수 강민첨과 방어를 맡았다. 물길을 이용한 기습은 귀주대첩보다 앞선 흥화진 전투에서 벌어졌다.",
    people:[["강감찬","상원수로 고려군을 지휘하고 흥화진에 복병을 숨겼다."],["소배압","수공에 타격을 입고도 개경으로 진격했다."]],
    key:"흥화진 수공 → 개경 방어 → 귀주대첩", reference:["우리역사넷 · 고려사 강감찬 열전",gangGamchan],
    losses:[2400,12100], available:[205900,87900], combat:[.37,.93]
  },
  {
    id:"scorched", invasion:3, event:"guiju", date:"1019년 1월", place:"신은현",
    title:"개경 앞에서 돌아선 소배압",
    phases:["강민첨이 거란군을 추격하다","개경에 원군 도착, 청야 작전","신은현에서 북쪽으로 회군"],
    summary:"고려군이 뒤를 쫓는 사이 현종은 성 밖의 곡식과 주민을 거둬들였다. 보급이 막힌 거란군은 북쪽으로 방향을 돌렸다.",
    detail:"강감찬은 김종현에게 군사 1만을 맡겨 수도를 지키게 했다. 거란군은 개경에서 백 리 떨어진 신은현까지 내려왔지만 2차 침입 때처럼 수도에 들어가지 못했다.",
    people:[["현종","주민을 성 안으로 들이고 적이 쓸 군량을 없앴다."],["소배압","추격과 보급난 속에서 개경 공격을 포기했다."]],
    key:"2차는 피란 · 3차는 청야 작전", reference:["우리역사넷 · 귀주 대첩",guiju],
    losses:[5200,15200], available:[204000,72700], combat:[.03,.79]
  },
  {
    id:"guiju", invasion:3, event:"guiju", date:"1019년 2월", place:"귀주",
    title:"귀주대첩, 퇴로를 막아 서다",
    phases:["강감찬이 귀주 동쪽 길목을 차단","김종현의 원군이 합류하다","고려군 총공세, 거란군 패주"],
    summary:"귀주 동쪽에서 두 군대가 맞섰다. 김종현이 이끄는 원군이 도착하자 고려군이 몰아붙였고 거란군의 대열이 무너졌다.",
    detail:"전투는 석천을 지나 반령까지 이어졌다. 돌아간 거란군은 수천 명이었다고 전한다. 사로잡히거나 흩어진 병사도 있어 돌아가지 못한 인원을 전사자로 볼 수는 없다. 고려는 강동 6주를 지켜냈다.",
    people:[["강감찬","귀주에서 길을 막고 원군과 함께 총공세에 나섰다."],["김종현","개경 방어에 나섰다가 귀주로 달려와 승기를 굳혔다."]],
    key:"1019년 귀주대첩 · 강동 6주 수호", reference:["우리역사넷 · 고려사 강감찬 열전",gangGamchan],
    losses:[9200,49300], available:[194800,5400], combat:[.12,.98]
  }
];

export function khitanSceneFor(event: string | undefined, requested: number) {
  if (!event) return -1;
  if (stages[requested]?.event === event) return requested;
  // The timeline's 1019 event refers to the decisive battle in February.
  if (event === "guiju") return stages.findIndex(s => s.id === "guiju");
  return stages.findIndex(s => s.event === event);
}

const mobilized: Record<Scene["invasion"], Pair | undefined> = {
  1: undefined, 2: [300000,400000], 3: [208300,100000]
};
export function khitanCounters(index:number, t:number) {
  const scene=stages[index], previous=stages[index-1];
  const start=previous?.invasion===scene.invasion ? previous.available : mobilized[scene.invasion];
  const [from,to]=scene.combat;
  const u=Math.min(1,Math.max(0,(t-from)/(to-from)));
  const progress=u*u*(3-2*u);
  return [0,1].map(side=>{
    const before=stages.slice(0,index).reduce((sum,s)=>sum+s.losses[side],0);
    const loss=before+Math.round(scene.losses[side]*progress);
    const strength=start&&scene.available
      ? Math.round(start[side]+(scene.available[side]-start[side])*progress)
      : undefined;
    return {loss,strength};
  });
}
