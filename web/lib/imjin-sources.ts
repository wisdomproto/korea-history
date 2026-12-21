import type { ImjinId } from "./imjin-links";

// Curated from the pictured materials, including questions missed by the old keyword index.
// Each tag indicates where a comparison is useful, not necessarily the correct choice.
export const imjinSources: Record<number, [string, ...ImjinId[]]> = {
  66022: ["동래부순절도·금산 칠백의총·징비록", "imjin"],
  74021: ["최희량의 전황 보고서와 이순신의 서명", "noryang", "myeongnyang"],
  49021: ["수군의 활약을 발표하는 세 학생", "hansan", "myeongnyang"],
  47022: ["불랑기포와 평양성 전투", "pyongyang-recovery", "hansan"],
  41023: ["선조가 의주에서 내린 교서", "imjin", "myeongnyang"],
  68020: ["전쟁에 참여한 두 인물의 초상", "myeongnyang", "noryang"],
  76021: ["이치 전투와 전라도 방어 지도", "imjin"],
  64024: ["전쟁에서 활약한 의병장과 승병장", "imjin"],
  51023: ["평양성 탈환을 알리는 가상 뉴스", "pyongyang-recovery", "myeongnyang"],
  77021: ["안동 병산 서원과 위패의 주인공", "imjin"],
  58021: ["김홍도의 호위 부대 그림과 훈련도감", "pyongyang-recovery"],
  55022: ["훈국등록으로 살펴본 군영", "pyongyang-recovery"],
  45024: ["의주 피란과 평양성 탈환 사이의 일기", "hansan", "pyongyang-recovery"],
  67024: ["조명 연합군의 평양성 탈환 기사", "pyongyang-recovery", "hansan"],
  62025: ["선조수정실록의 행주산성 전투 기록", "pyongyang-recovery", "myeongnyang"],
  78022: ["일본군의 진주성 공격 기록", "imjin"],
  70021: ["오희문의 쇄미록에 담긴 피란 생활", "imjin"],
  60025: ["쇄미록에 기록된 전쟁 초기 상황", "imjin"],
  56023: ["왜적에 맞서자고 호소하는 글", "imjin", "noryang"],
  55023: ["탄금대 전투를 다룬 가상 신문", "imjin"],
  52032: ["서양인의 기록으로 살펴본 격전지", "imjin"],
  48025: ["전투가 있었던 지역의 답사 지도", "imjin"],
  43024: ["삼수병 모집 공고", "pyongyang-recovery"],
  80022: ["전쟁 이후 조선과 일본의 교섭", "noryang"],
  79022: ["왜란이 끝난 뒤의 대외 관계", "noryang"],
  67026: ["조선 후기 군사 조직의 정비", "pyongyang-recovery"],
  65026: ["전쟁 기록 속 진주성 전투", "imjin"],
  63047: ["동래성 전투를 포함한 여러 전쟁 기록", "imjin"],
  63048: ["전투 기록과 지역사 탐구", "imjin"],
  44027: ["전후 인삼 교역과 은화", "noryang"],
};

export const objectComparisons: Record<string, number[]> = {
  dongnae: [66022, 63047, 64024],
  dispatch: [74021],
  guns: [47022, 58021],
  diary: [45024, 49021, 74021],
  pyongyang: [51023, 67024, 47022],
};
