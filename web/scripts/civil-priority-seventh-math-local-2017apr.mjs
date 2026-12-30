import national from './civil-priority-seventh-math-national-2017.mjs';
export default function(review) {
  national((stem,paper,n,answer,topic,reasons,term,alternative,prompt,study) => {
    const notes = {
      2:'수집 보기 ①은 식이 잘못 전사되었다. 원문 ①은 16x−32이다.',
      6:'수집 보기 ④의 부등호가 뒤집혀 있다. 원문 보기의 k≥−4가 수학적 정답이다.',
      11:'수집 보기 ④ 포함관계가 반대로 전사되었다. 원문의 Bᶜ⊂Aᶜ가 수학적 정답이다.',
      12:'수집 보기 ④가 ①과 동일한 이미지로 잘못 연결되었으나 어느 쪽도 적분값 2x²+C와 일치하지 않는다.',
      13:'수집된 세 번째 수 c는 원문상 숫자 5이다. 이 누락을 원본 확인하여 수정해야 한다.',
      18:'수집 부등식의 2x2y는 원문상 −2x−2y가 들어간 식이다. 현 문자 전사 그대로라면 유계 영역이 아니다.'
    };
    const finalReasons = notes[n] ? reasons.map(reason => reason+' '+notes[n]) : reasons;
    review('9급-지방직-공무원-수학','qs20170408',n,answer,topic,finalReasons,term,alternative,prompt,study);
  });
}
