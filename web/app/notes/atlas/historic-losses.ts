import {lossProgress} from "./campaign-losses";

export type Conflict="imjin"|"byungja";
// Selected human losses only. Ship outcomes and prisoner totals are not casualties.
export const reports={
  imjin:[
    [0,2,0,"부산진·동래성 정발·송상현 전사","https://sillok.history.go.kr/id/knb_12504014_001"],
    [3,1500,0,"금산 의병·승군 약 1,500명","https://encykorea.aks.ac.kr/Article/E0007820"],
    [5,138,3000,"한산도 포함 제3차 출전 전체 · 조선 전사 19명·부상 119명, 일본 사망 3천 명 이상 추정","https://contents.history.go.kr/front/kc/printViewPopup.do?levelId=kc_i306000"],
    [7,0,1285,"평양성 탈환 · 일본군 참획 기록","https://contents.history.go.kr/front/nh/view.do?levelId=nh_029_0020_0020_0050_0020"],
    [8,0,130,"행주 · 일본군 퇴각 시 참획 기록","https://encykorea.aks.ac.kr/Article/E0062859"],
    [9,5000,0,"제2차 진주성 · 수비군 약 5천 명","https://jinju.museum.go.kr/kor/html/sub02/0202.html?mng_no=40&mode=V"],
  ],
  byungja:[
    [2,0,86,"남한산성 출격 · 청군 6명, 30명, 50여 명","https://contents.history.go.kr/data/pdf/nh/nh_029_0030.pdf#page=70"],
    [2,300,0,"남한산성 출격 · 조선군 300명 이상 전사","https://www.seoul.co.kr/news/plan/BJhoran/2008/07/30/20080730026001"],
    [3,2,0,"쌍령 · 허완·민영 전사","https://encykorea.aks.ac.kr/Article/E0034115"],
    [4,0,1,"광교산 · 양구리 전사","https://contents.history.go.kr/front/km/view.do?levelId=km_007_0050_0040_0010"],
  ],
} as const;

export function recordedLosses(war:Conflict,index:number,progress:number){
  const fraction=lossProgress(progress);
  let blue=0,red=0;
  for(const [scene,b,r] of reports[war]){
    const weight=scene<index?1:scene===index?fraction:0;
    blue+=Math.round(b*weight);
    red+=Math.round(r*weight);
  }
  return [blue,red];
}
