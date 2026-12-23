import type { StudyCase } from "./study-case";

export const cases: Record<string, StudyCase> = {
  "vocabulary": {
    title: "빈칸 앞뒤에서 뜻의 방향 잡기",
    example: "After the wells dried up, the once habitable island became barren. 우물이 마른 뒤 한때 살 만했던 섬은 메마른 땅이 되었다.",
    why: "once는 과거 상태, became은 변화 뒤 상태를 가리킨다. habitable은 사람이 살 수 있다는 뜻이고 inhabited는 실제로 사람이 살고 있다는 뜻이다. vulnerable은 위험의 대상을 to로 연결한다.",
    practice: [
      ["habitable","With clean air and water, the planet may be ___. (거주 가능한)","barren","The ___ soil could support no crops. (척박한)"],
      ["vulnerable","Coastal towns are ___ to flooding. (취약한)","resistant","This variety is ___ to disease. (저항력이 있는)"],
      ["preserve","We must ___ the original records. (보존하다)","reserve","We must ___ a room in advance. (예약하다)"],
      ["affect","The delay may ___ sales. (영향을 주다)","effect","The delay had an ___ on sales. (영향)"],
      ["waive","The museum will ___ the fee. (면제하다)","charge","The museum will ___ a small fee. (청구하다)"],
    ],
  },
  "grammar": {
    title: "동사 자리 세기 · 요구와 사실 진술",
    example: "The policy requires that each visitor sign in and wear a badge. 규정상 방문객은 모두 서명하고 명찰을 달아야 한다.",
    why: "주절 동사는 requires다. 요구 내용인 that절에는 미국식 영어에서 동사원형 sign과 wear가 병렬로 온다. 반면 suggest가 정황상 사실을 시사하면 일반 시제를 쓴다.",
    practice: [
      ["submit","The rule requires that she ___ a form.","submits","She usually ___ a form on Friday."],
      ["be","They insisted that he ___ present tomorrow.","was","The record shows that he ___ present yesterday."],
      ["dated","Each form must be signed and ___.","date","Please sign and ___ each form."],
      ["since","I have lived here ___ 2020.","for","I have lived here ___ two years."],
      ["would have called","If I had known, I ___ yesterday.","would call","If I knew his number now, I ___ him right away."],
    ],
  },
  "reading-main": {
    title: "주제문 만들기 · 대상과 변화 묶기",
    example: "Residents used to sort waste into ten bins. The city now uses four bins with identical labels across districts. Sorting has become much easier.",
    why: "ten과 four는 변화의 증거다. identical labels는 지역마다 달랐던 기준을 통일했다는 단서다. 둘을 포괄하는 표현은 simplifying waste sorting이다. 통의 개수만 제목으로 쓰면 변화의 목적이 빠진다.",
    practice: [
      ["simplification","‘cut ten steps to four’의 핵심 변화는 ___이다.","expansion","‘add five new services’의 핵심 변화는 ___이다."],
      ["소재","‘Local libraries’는 글의 ___다.","주장","‘Libraries help bridge the digital divide’는 글의 ___이다."],
      ["사례","‘For instance’ 뒤에는 ___가 온다.","요약","‘In short’ 뒤에는 ___이 온다."],
      ["제안","‘The city should act’는 ___이다.","사실 보고","‘The city acted yesterday’는 ___다."],
      ["중요성","‘Why parks matter’는 공원의 ___을 다룬다.","방법","‘How to design parks’는 공원 설계 ___을 다룬다."],
    ],
  },
  "reading-detail": {
    title: "조건과 예외를 붙여서 읽기",
    example: "Garden waste may be collected on Fridays if space permits. Food waste must be sealed. 여유 공간이 있으면 금요일에 정원 쓰레기를 수거할 수 있다. 음식물 쓰레기는 밀봉해야 한다.",
    why: "대상별로 요일·조건·의무를 나눈다. if를 지우면 조건부 수거가 확정처럼 보인다. may와 must를 맞바꾸면 선택과 의무가 뒤집힌다.",
    practice: [
      ["may","Visitors ___ borrow a map if they wish. (선택)","must","All drivers ___ stop here. (의무)"],
      ["이하","‘no more than ten’은 열 개 ___다.","미만","‘fewer than ten’은 열 개 ___이다."],
      ["제외","‘except Monday’는 월요일을 ___한다.","포함","‘including Monday’는 월요일을 ___한다."],
      ["격주","‘every other week’는 ___다.","주 2회","‘twice a week’는 ___다."],
      ["오지 않으면","‘unless it rains’는 비가 ___이라는 조건이다.","오면","‘if it rains’는 비가 ___이라는 조건이다."],
    ],
  },
  "translation": {
    title: "한국어의 ‘수’를 영어 주어로 옮기기",
    example: "지원자 수가 늘고 있다 → The number of applicants is rising. 여러 지원자가 기다린다 → A number of applicants are waiting.",
    why: "the number는 하나의 수치이므로 단수다. a number of는 many와 비슷해 뒤의 복수 명사에 맞춘다. 한국어에서 생략된 행위자도 찾아 능동과 수동을 결정한다.",
    practice: [
      ["is","The number of requests ___ growing.","are","A number of requests ___ pending."],
      ["was postponed","The meeting ___ by the chair.","postponed","The chair ___ the meeting."],
      ["meeting","I look forward to ___ you.","meet","I hope to ___ you."],
      ["wait","She made me ___ outside.","to wait","I was made ___ outside."],
      ["he lives","Please tell me where ___.","does he live","Where ___?"],
    ],
  },
  "reading-flow": {
    title: "문장 순서 · 대명사의 출발점과 전환점",
    example: "Two teams prepared to compete. They soon realized that both would lose money. Instead, they agreed to cooperate.",
    why: "They와 both가 가리킬 복수 대상이 먼저 필요하다. 손실을 깨달은 것이 전환의 계기다. Instead 뒤에는 이전 행동을 대신하는 협력이 온다. 연결어를 가린 뒤에도 원인과 행동이 이어지는지 확인한다.",
    practice: [
      ["former","Of tea and coffee, the ___ refers to tea.","latter","Of tea and coffee, the ___ refers to coffee."],
      ["하락","‘this decline’ 앞에는 수치가 ___한 내용이 필요하다.","상승","‘this increase’ 앞에는 수치가 ___한 내용이 필요하다."],
      ["추가","‘Moreover’는 앞 논거에 내용을 ___한다.","대체","‘Instead’는 앞 행동을 다른 행동으로 ___한다."],
      ["결과","‘as a result’는 ___를 이끈다.","원인","‘because of’ 뒤 명사구는 ___을 제시한다."],
      ["유사성","‘Similarly’는 앞 사례와의 ___을 알린다.","차이","‘By contrast’는 앞 사례와의 ___를 알린다."],
    ],
  },
  "practical": {
    title: "대화의 짝 · 응답에서 질문 복원",
    example: "Who should I notify if I am late? — Call the secretary at extension 204. 늦을 때 알릴 사람은 비서이고 연락 방법은 내선 204번이다.",
    why: "사람을 묻는 말과 연락 방법을 묻는 말을 분리한다. 안내문에서는 신청 마감일과 실제 행사일, 문의처와 제출처가 다를 수 있으므로 동사와 목적어를 함께 표시한다.",
    practice: [
      ["Who","___ should I notify? — Your supervisor.","How","___ should I notify her? — By email."],
      ["내선번호","‘extension 204’는 ___다.","지역번호","‘area code 02’는 ___다."],
      ["연결","‘Could you put me through?’는 전화 ___ 요청이다.","대기","‘Could you hold on?’은 통화 중 ___ 요청이다."],
      ["접수 마감일","‘Applications close May 2’의 날짜는 ___이다.","행사일","‘The workshop takes place May 9’의 날짜는 ___이다."],
      ["거절","‘I’m afraid I can’t make it’은 참석 ___이다.","수락","‘Count me in’은 참여 ___이다."],
    ],
  },
  "reading-tone": {
    title: "감정의 변화 · 사건 전후의 신체 반응",
    example: "My hands shook as I opened the envelope. Then I saw the word accepted and jumped for joy. 봉투를 열 때 손이 떨렸고 합격을 확인한 뒤 기뻐서 뛰었다.",
    why: "떨림 하나만으로 기쁨과 불안을 확정하기 어렵다. 결과를 모르는 앞부분과 좋은 소식을 확인한 뒷부분을 나눈다. 긴장이 풀리는 안도와 적극적으로 기뻐하는 환희도 구별한다.",
    practice: [
      ["thrilled","‘I jumped for joy’에 어울리는 감정은 ___다.","anxious","‘I feared the worst’에 어울리는 감정은 ___다."],
      ["안도","‘What a relief!’는 ___다.","유감","‘What a shame!’은 ___이다."],
      ["skeptical","‘I doubt the figures’는 ___한 태도다.","supportive","‘I fully endorse the plan’은 ___한 태도다."],
      ["optimistic","‘There is still hope’는 ___한 전망이다.","pessimistic","‘Nothing will ever improve’는 ___한 전망이다."],
      ["경고","‘Beware of thin ice’는 ___다.","격려","‘You can do it’은 ___다."],
    ],
  },
  "reinforce": {
    title: "자리로 품사 구분하기 · 연결동사와 일반동사",
    example: "The soup smells good. The chef smelled the soup carefully. 첫 문장은 수프의 상태, 둘째는 요리사가 냄새를 맡은 방식이다.",
    why: "연결동사 뒤에서 주어를 설명하면 형용사, 행위의 방식을 꾸미면 부사를 쓴다. 전치사 뒤는 명사 자리여서 동작을 넣으려면 동명사로 바꾼다.",
    practice: [
      ["clear","The answer seems ___.","clearly","She explained the answer ___."],
      ["writing","He is interested in ___ poetry.","write","He decided to ___ poetry."],
      ["because of","We stayed home ___ the storm.","because","We stayed home ___ it was stormy."],
      ["Despite","___ the rain, they left.","Although","___ it rained, they left."],
      ["much less","He can’t read French, ___ write it. (부정의 강화)","still more","He likes reading, ___ writing. (긍정의 강화)"],
    ],
  },
};
