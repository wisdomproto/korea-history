export type Conflict="imjin"|"byungja";
// Reference entries are shown separately. Never add them to the animation totals.
export const reports={
  imjin:[
    [0,2,0,"부산진·동래성 정발·송상현 전사","https://sillok.history.go.kr/id/knb_12504014_001"],
    [3,1500,0,"금산 의병·승군 약 1,500명","https://encykorea.aks.ac.kr/Article/E0007820"],
    [5,138,3000,"한산도 포함 제3차 출전 전체 · 조선 전사 19명·부상 119명, 일본 사망 3천 명 이상 추정","https://contents.history.go.kr/front/kc/printViewPopup.do?levelId=kc_i306000"],
    [7,0,1285,"평양성 탈환 · 일본군 참획 1,285급","https://contents.history.go.kr/front/nh/view.do?levelId=nh_029_0020_0020_0050_0020"],
    [8,0,130,"행주 · 일본군 퇴각 시 참획 130급","https://encykorea.aks.ac.kr/Article/E0062859"],
    [9,5000,0,"제2차 진주성 · 수비군 약 5천 명","https://jinju.museum.go.kr/kor/html/sub02/0202.html?mng_no=40&mode=V"],
  ],
  byungja:[
    [2,0,86,"남한산성 출격 · 청군 6명, 30명, 50여 명","https://contents.history.go.kr/data/pdf/nh/nh_029_0030.pdf#page=70"],
    [2,300,0,"남한산성 출격 · 조선군 300명 이상 전사","https://www.seoul.co.kr/news/plan/BJhoran/2008/07/30/20080730026001"],
    [3,2,0,"쌍령 · 허완·민영 전사","https://encykorea.aks.ac.kr/Article/E0034115"],
    [4,0,1,"광교산 · 양구리 전사","https://contents.history.go.kr/front/km/view.do?levelId=km_007_0050_0040_0010"],
  ],
} as const;

type Pair = readonly [joseonAndAllies:number, opponent:number];
type Segment = {
  label:string;
  // Fighting elsewhere between scenes, then the action shown on the map.
  between:Pair;
  action:Pair;
  peak:number;
};

// Playback assumptions, not historical headcounts. Imjin period totals are scaled
// to the order of magnitude of military losses in Choi's table 6. The distribution
// within each period is illustrative. No ship-to-person conversion is used.
export const lossPlan:Record<Conflict, readonly Segment[]> = {
  imjin:[
    {label:"부산진·동래성",       between:[0,0],         action:[4200,400],   peak:.75},
    {label:"상주·탄금대",         between:[1200,300],    action:[7600,950],   peak:.70},
    {label:"한양과 평양으로 북상", between:[3200,950],    action:[12800,4200], peak:.50},
    {label:"각지의 의병 항전",     between:[3700,2000],   action:[3600,4300],  peak:.56},
    {label:"옥포 해전",           between:[349,450],     action:[1,650],      peak:.64},
    {label:"한산도 등 3차 출전",   between:[812,1400],    action:[138,3000],   peak:.78},
    {label:"제1차 진주성",        between:[4000,10500],  action:[1000,7000],  peak:.57},
    {label:"평양성 탈환",         between:[6500,14300],  action:[4000,5200],  peak:.61},
    {label:"벽제관·행주산성",      between:[7600,9900],   action:[400,2500],   peak:.57},
    {label:"제2차 진주성과 강화 교섭기",between:[8900,13500],action:[5000,6500],peak:.76},
    {label:"재침과 칠천량",       between:[2300,850],    action:[10400,1350], peak:.73},
    {label:"남원·직산과 명량",     between:[18000,4300],  action:[100,5500],   peak:.74},
    {label:"울산·사천·순천과 노량", between:[47000,8400],  action:[900,8600],   peak:.62},
  ],
  // No comparable campaign total. Model the relief columns separately from
  // the besieged garrison. The last increment is for Gimhwa, before surrender.
  byungja:[
    {label:"압록강 도하와 남하", between:[0,0],       action:[450,120],   peak:.55},
    {label:"한양 진입",        between:[450,110],   action:[550,150],   peak:.48},
    {label:"남한산성 포위",     between:[350,120],   action:[1600,740],  peak:.64},
    {label:"험천·쌍령",        between:[3500,500],  action:[1650,300],  peak:.68},
    {label:"광교산 반격",      between:[350,140],   action:[400,2600],  peak:.55},
    {label:"강화도 함락",      between:[2150,820],  action:[850,1000],  peak:.75},
    {label:"항복 전 김화 전투", between:[2250,3050], action:[0,0],       peak:0},
  ],
};

function offsets(plan:readonly Segment[]){
  let blue=0,red=0;
  return plan.map(({between,action}):Pair=>{
    const before:Pair=[blue,red];
    blue+=between[0]+action[0];
    red+=between[1]+action[1];
    return before;
  });
}
const starts={imjin:offsets(lossPlan.imjin),byungja:offsets(lossPlan.byungja)};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function growth(t:number,peak:number){
  // A steady background rate plus a smooth surge during the main clash.
  const start=Math.max(0,peak-.24);
  const u=clamp((t-start)/(Math.min(1,peak+.24)-start));
  return .24*t+.76*u*u*(3-2*u);
}

export function estimatedLosses(war:Conflict,index:number,progress:number,travel:number):Pair{
  const {between,action,peak}=lossPlan[war][index];
  const before=starts[war][index];
  const route=growth(clamp(travel),.5);
  const combat=travel<1?0:growth(clamp(progress),peak);
  const total=(i:0|1)=>before[i]+Math.round(between[i]*route+action[i]*combat);
  return [total(0),total(1)];
}
