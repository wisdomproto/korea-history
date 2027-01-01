// Each rule describes one narrowly specified question and classifies each option.
// Rules return nothing unless all options are independently classified and exactly one fits.
const rules = [];
function rule(prompt, correct, incorrect, fact) {
  rules.push({prompt,correct,incorrect,fact});
}
const normalize = text => (text??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/\([^)]*\)/g,'').replace(/[.?!]/g,'');

rule(/사과를깎?아|사과를깍아/, /^섬유소$|^셀룰로오스$/, /^(산화효소|산소|페놀류|폴리페놀|폴리페놀산화효소)$/, '사과의 효소적 갈변은 폴리페놀산화효소, 산소, 페놀성 기질과 관련된다. 섬유소 자체는 갈변의 직접적인 반응 성분이 아니다.');
rule(/^(다음중)?발효식품이아닌것은$/, /^(두부|두유|콩장|잼)$/, /^(식빵|치즈|맥주|김치|젓갈|된장|요구르트|청국장|막걸리)$/, '일반 두부는 산이나 염을 이용한 응고식품, 두유는 콩 추출 가공품, 일반 콩장은 조림식품이다. 김치·젓갈·된장·식빵·일반 치즈·맥주는 발효 공정을 거친다.');
rule(/우유가공품이아닌것은/, /^(마시멜로우|마시멜로|마요네즈)$/, /^(치즈|버터|아이스크림|액상발효유|요구르트|연유|분유)$/, '치즈·버터·요구르트 등은 대표 우유 가공품이다. 일반 마요네즈는 달걀과 식용유를 유화한 조미식품이다.');
rule(/간디스토마.*제2중간숙주.*감염/, /^피낭유충$/, /^(레디아|유모유충|포자유충)$/, '간흡충의 사람 감염형은 민물고기 조직에 있는 피낭유충이다. 레디아·유모유충·포자유충은 발육 단계에서 구별된다.');
rule(/곰팡이가아닌것은/, /^클로스트리디움(속)?$/, /^(아스퍼질러스|아스페르길루스|페니실리움|페니실러움|리조푸스)(속)?$/, '클로스트리디움은 세균의 속이다. 아스페르길루스·페니실리움·리조푸스는 곰팡이류이다.');
rule(/침.*소화효소의작용은/, /^전분을맥아당으로변화시킨다$/, /^(단백질을펩톤으로분해시킨다|설탕을포도당과과당으로분해시킨다|카제인을응고시킨다)$/, '침의 α-아밀라아제는 전분을 맥아당·덱스트린 등으로 분해한다. 단백질 분해효소 및 수크레이스의 작용과 구분한다.');
rule(/(?:아질산염|아질산).*아민.*발암|아질산염.*산성.*발암/, /^(엔)?니트로사민$/, /^(지질과산화물|벤조피렌|포름알데히드|포름알데하이드|pcb|말론알데히드)$/, '아질산염과 아민의 반응으로 니트로사민이 생성될 수 있다. 다른 오염물질의 생성 기전과 구별한다.');
rule(/5탄당이아닌것은/, /^(갈락토오스|만노오스|프럭토오스|포도당|과당)$/, /^(자일로오스|크실로오스|아라비노오스|리보오스)$/, '5탄당은 리보오스·자일로오스·아라비노오스이고 갈락토오스·만노오스·과당은 6탄당이다.');
rule(/5탄당은$/, /^(자일로오스|크실로오스|아라비노오스|리보오스)$/, /^(갈락토오스|만노오스|프럭토오스|포도당|과당)$/, '5탄당은 리보오스·자일로오스·아라비노오스이고 갈락토오스·만노오스·과당은 6탄당이다.');
rule(/황함유아미노산이아닌것은/, /^트레오닌$/, /^(시스틴|메티오닌|시스테인)$/, '트레오닌은 황을 포함하지 않고 시스틴·메티오닌·시스테인은 황 함유 아미노산이다.');
rule(/(?:디피티|dpt|d\.p\.t).*관계없는/, /^(풍진|페스트|콜레라|홍역|결핵)$/, /^(디프테리아|백일해|파상풍)$/, 'DPT는 디프테리아·백일해·파상풍에 대한 혼합 예방접종을 의미한다.');
rule(/(?:시신경|실명).*물질은/, /^(메틸알코올|메탄올)$/, /^(납|수은|청산|비소)$/, '메탄올 중독은 대사산물의 영향으로 시신경 손상을 포함한 심각한 증상을 일으킬 수 있다.');
rule(/중성지방의구성성분은/, /^지방산과글리세롤$|^글리세롤과지방산$/, /^(탄소와질소|아미노산|포도당과지방산|탄소와수소)$/, '중성지방은 글리세롤과 세 분자의 지방산이 에스터 결합한 구조이다.');

export function contextualCookingRule(q) {
  if(q.images?.length || q.choices.some(c=>c.images?.length) || q.choices.length!==4) return;
  const prompt=normalize(q.text);
  for(const r of rules) {
    if(!r.prompt.test(prompt)) continue;
    // Narrow apple rule to a negative direct-mechanism question only.
    if(r.fact.startsWith('사과의') && !/갈변현상과관계없는/.test(prompt))continue;
    const classified=q.choices.map(c=>{
      const t=normalize(c.text);return r.correct.test(t)?true:r.incorrect.test(t)?false:null;
    });
    if(classified.includes(null)||classified.filter(Boolean).length!==1) continue;
    const answer=q.choices[classified.indexOf(true)].number;
    return {answer,options:q.choices.map((c,i)=>({number:c.number,selected:classified[i],reason:r.fact})),basis:'context-specific fact rule'};
  }
}
