import { HISTORY_EVENTS, type HistoryPlace } from "./history-events";
import { IMJIN_QUESTIONS, imjinHref } from "./imjin-links";
export { IMJIN_NOTE, IMJIN_PATH, imjinHref } from "./imjin-links";

const sections = [
  {
    id: "imjin", title: "임진왜란 발발", marker: "부산포",
    heading: "왜 선조는 의주까지 피란했을까?",
    paragraphs: [
      "일본군이 부산포에 상륙했다. 정발은 부산진성에서, 송상현은 동래성에서 맞섰다. 충주 탄금대에서 신립이 이끄는 조선군마저 패하면서 한양으로 향하는 길이 열렸다.",
      "선조는 한양을 떠나 의주까지 피란했다. 광해군은 분조를 이끌고 각지의 항전을 독려했다. 육지에서는 의병이 일어났고 바다에서는 조선 수군이 맞섰다.",
    ],
    takeaway: "부산진성의 정발, 동래성의 송상현, 탄금대의 신립을 장소와 함께 기억하자.",
    sequence: ["부산진·동래성 전투", "탄금대 전투", "선조 피란"],
    tags: ["부산진성", "동래성", "선조 피란"],
  },
  {
    id: "hansan", title: "한산도 대첩", marker: "한산도",
    heading: "왜 견내량을 벗어났을까?",
    paragraphs: [
      "일본 수군이 머물던 견내량은 물길이 좁았다. 조선 수군의 큰 배들을 돌리고 여러 척이 나란히 진을 펼치기 어려운 곳이었다.",
      "이순신은 일본 수군을 한산도 앞의 넓은 바다로 끌어냈다. 조선 수군은 양쪽 날개로 적을 감싸는 학익진을 펼쳐 승리했다. 이 승리로 남해의 제해권을 지키고 일본군의 해상 보급을 방해했다.",
    ],
    takeaway: "한산도에서 승리한 때는 선조가 의주로 피란한 뒤, 조명 연합군이 평양성을 되찾기 전이다.",
    sequence: ["선조 피란", "한산도 대첩", "평양성 탈환"],
    tags: ["이순신", "견내량", "학익진"],
  },
  {
    id: "pyongyang-recovery", title: "평양성 탈환", marker: "평양",
    heading: "평양성을 되찾은 뒤에는?",
    paragraphs: [
      "임진왜란 이듬해인 1593년, 조선군과 이여송이 이끄는 명군이 힘을 합쳐 일본군이 차지한 평양성을 되찾았다.",
      "이어 권율이 행주산성에서 일본군을 물리쳤다. 일본군이 남쪽으로 물러나면서 전세가 바뀌었지만 전쟁은 끝나지 않았다. 명과 일본은 강화 교섭에 들어갔다.",
    ],
    takeaway: "평양성 탈환의 주체는 조명 연합군이다. 그 뒤의 행주 대첩은 권율이 이끌었다.",
    sequence: ["한산도 대첩", "평양성 탈환", "행주 대첩"],
    tags: ["조명 연합군", "이여송", "권율"],
  },
  {
    id: "myeongnyang", title: "명량 대첩", marker: "명량",
    heading: "이번에는 왜 좁은 바다였을까?",
    paragraphs: [
      "평양성 탈환과 행주 대첩 이후 이어지던 강화 교섭이 결렬됐다. 1597년 일본군이 다시 침략했다. 이때의 침략이 정유재란이다.",
      "이순신은 명량 해협의 좁은 물길과 거센 물살을 이용해 일본 수군을 막아 냈다. 한산도에서 적을 넓은 바다로 유인했던 전술과 대조해 보자.",
    ],
    takeaway: "평양성 탈환은 1593년, 명량 대첩은 정유재란이 일어난 1597년이다.",
    sequence: ["평양성 탈환", "정유재란", "명량 대첩"],
    tags: ["정유재란", "울돌목", "이순신"],
  },
  {
    id: "noryang", title: "노량 해전", marker: "노량",
    heading: "노량에서 맞선 상대는 누구였을까?",
    paragraphs: [
      "도요토미 히데요시가 사망한 뒤 일본군이 조선에서 철수하기 시작했다. 조선과 명의 연합 수군은 노량 해협에서 퇴각하던 일본 수군과 싸웠다.",
      "이순신은 이 전투에서 전사했다. 일본군이 물러나면서 1592년 부산포에서 시작된 7년 전쟁이 끝났다.",
    ],
    takeaway: "정유재란 때 물살을 이용한 승리는 명량, 퇴각하는 일본군과 싸운 마지막 해전은 노량이다.",
    sequence: ["명량 대첩", "노량 해전", "전쟁 종결"],
    tags: ["일본군 철수", "조명 연합 수군", "이순신 전사"],
  },
] as const;

export const IMJIN_EVENTS = sections.map(section => {
  const event = HISTORY_EVENTS.find(e => e.id === section.id);
  if (!event?.place) throw new Error("Missing history event or location: " + section.id);
  return { ...event, ...section, question: IMJIN_QUESTIONS[section.id], place: event.place as HistoryPlace };
});
export type ImjinEvent = (typeof IMJIN_EVENTS)[number];
export function imjinEvent(id?: string | null) {
  return IMJIN_EVENTS.find(event => event.id === id);
}

export const SEQUENCE_QUESTIONS = [45024, 51023];

// The question, choices, points and official answer come from the exam file.
// These notes explain the clues in the image, including an accessible alternative.
export const IMJIN_GUIDES: Record<number, {
  event: string; topic: string; source: string; reason: string; choices: string[];
}> = {
  64024: {
    event: "imjin", topic: "전쟁과 인물",
    source: "의병을 일으킨 조헌과 승병을 이끈 사명 대사가 왜군에 맞선 전쟁을 다룬 자료다.",
    reason: "조헌의 의병과 사명 대사의 승병이 활약한 전쟁은 임진왜란이다. 일본군이 부산에 상륙한 직후 송상현은 동래성에서 항전했다.",
    choices: ["이종무가 대마도를 정벌한 때는 세종 때다.", "", "김상용의 강화도 순절은 병자호란 때다.", "최영의 홍산 전투는 고려 말이다.", "강홍립의 파병은 광해군 때다."],
  },
  45024: {
    event: "hansan", topic: "일기 속 사건 순서",
    source: "앞 기록에서는 임금이 의주로 피란했다. 일기 일부가 훼손된 뒤의 기록에는 조선과 명의 군대가 평양성을 되찾았다는 소식이 나온다.",
    reason: "선조가 의주로 피란한 뒤인 1592년에 이순신이 한산도에서 승리했다. 조명 연합군이 평양성을 되찾은 때는 이듬해인 1593년이다.",
    choices: ["", "부산진성 전투는 선조가 의주로 피란하기 전이다.", "정유재란은 평양성 탈환보다 뒤인 1597년에 시작됐다.", "강홍립 부대는 전쟁이 끝난 후 광해군 때 파견됐다.", "정봉수와 이립은 정묘호란 때 활약했다."],
  },
  51023: {
    event: "myeongnyang", topic: "전투의 선후 관계",
    source: "조선과 명의 연합군이 일본군에게서 평양성을 되찾았다는 소식을 전하는 가상 뉴스다.",
    reason: "가상 뉴스는 1593년 평양성 탈환을 다룬다. 이보다 뒤인 1597년, 정유재란 때 이순신이 명량에서 승리했다.",
    choices: ["", "최무선이 활약한 진포 전투는 고려 말이다.", "탄금대 전투는 임진왜란 첫해인 1592년이다.", "김종서의 6진 개척은 세종 때의 일이다.", "삼별초의 항쟁은 고려 때다."],
  },
};

export function evidenceHref(questionId: number, studySession = false) {
  const guide = IMJIN_GUIDES[questionId];
  if (!guide) return undefined;
  return imjinHref(guide.event) + "&fromExam=" + questionId + (studySession ? "&fromStudy=1" : "");
}

const compact = (value: string) => value.toLowerCase().replace(/\s/g, "");
export function findImjinEvent(term: string) {
  const query = compact(term);
  if (!query) return undefined;
  const matches = IMJIN_EVENTS.filter(e =>
    [e.title, e.place.label, ...e.tags, ...e.keywords].some(word => compact(word).includes(query))
  );
  return matches.length === 1 ? matches[0] : undefined;
}
