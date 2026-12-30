// 2017.4.8 국가직·지방직에 같은 문제가 출제되었다.
// 지방직 원문과 모든 선택지 및 별도로 스캔된 15개 지문 이미지를 대조하였다.
import national from './civil-priority-seventh-social-national2017.mjs';
export default function(review){
  national((_stem,_paper,...reviewed)=>review('9급-지방직-공무원-사회','qq20170408',...reviewed));
}
