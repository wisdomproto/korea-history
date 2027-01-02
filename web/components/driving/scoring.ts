import drivingBank from "@/lib/driving-bank.json";

export type ScorableQuestion = { id: number; type: string; answers: number[] };
type MockQuestion = ScorableQuestion & { question?: string; options?: string[]; explanation?: string };

export const TOPIC_LABELS: Record<string, string> = {
  specialty: '대형·특수 면허',
  pedestrian: '보행자·어린이·노인 보호',
  traffic: '통행·교차로·속도·주정차',
  hazard: '위험 상황·사고 대응',
  driver: '운전자 의무·음주·난폭운전',
  penalty: '벌점·처벌·교통법규',
  vehicle: '차량 점검·등록·친환경',
  license: '운전면허·차량 정의',
  cycling: '자전거·개인형 이동장치',
  emergency: '긴급자동차',
  '주의표지': '주의표지',
  '규제표지': '규제표지',
  '지시표지': '지시표지',
  '보조표지': '보조표지',
  '노면표시': '노면표시',
  '안내표지': '안내표지',
  '표지 기타': '기타 안전표지',
};

const specialtyIds = new Set<number>(drivingBank.specialtyQuestionIds);
const reviewedTopics = new Map<number, string>(
  Object.entries(drivingBank.topicQuestionIds).flatMap(([topic, ids]) =>
    ids.map(id => [id, topic] as const)),
);

// New editions and visual questions can be classified from their question,
// explanation and correct choices, without relying on question numbering.
const topicPatterns: [string, RegExp][] = [
  ['emergency', /긴급자동차|구급차|소방차|응급차|사이렌|긴급차량/],
  ['pedestrian', /보행자|횡단보도|무단횡단|어린이|노인보호|고령자|교통약자|장애인보호/],
  ['cycling', /자전거|개인형\s*이동장치|원동기장치자전거|전동킥보드/],
  ['driver', /음주|약물운전|졸음|과로|난폭운전|보복운전|운전태도|마음가짐|배려운전/],
  ['hazard', /화재|침수|폭우|안개|빗길|눈길|결빙|살얼음|수막|고장|펑크|응급처치|사각지대|돌발|낙석|2차\s*사고|위험상황/],
  ['penalty', /벌점|범칙금|과태료|처벌|형사입건|공소|손해배상|행정처분|면허\s*취소/],
  ['license', /면허증|운전면허|적성검사|정기교육|자동차의\s*정의/],
  ['vehicle', /일상점검|정기검사|타이어|연료|충전|배터리|자동차관리법|등록번호|수소차|전기차|경제운전|친환경|제동장치/],
  ['traffic', /교차로|차로|신호|속도|앞지르기|주차|정차|좌회전|우회전|유턴|안전거리|통행/],
];

export function mockTopic(question: MockQuestion): string {
  if (specialtyIds.has(question.id)) return 'specialty';
  const explanation = question.explanation ?? '';
  const stem = question.question ?? '';
  if (question.type === 'sign') {
    const sign = /주의\s*표지|규제\s*표지|지시\s*표지|보조\s*표지|노면\s*표시|안내\s*표지/.exec(stem + ' ' + explanation);
    return sign ? sign[0].replace(/\s/g, '') : '표지 기타';
  }
  const reviewed = reviewedTopics.get(question.id);
  if (reviewed && question.type === 'text') return reviewed;
  const correctChoices = question.answers.map(answer => question.options?.[answer - 1] ?? '').join(' ');
  return topicPatterns.find(([, pattern]) => pattern.test(stem))?.[0]
    ?? topicPatterns.find(([, pattern]) => pattern.test(explanation + ' ' + correctChoices))?.[0]
    ?? 'traffic';
}

export const MOCK_BLUEPRINT = [
  { type: 'text', answers: 1, count: 17, points: 2 },
  { type: 'text', answers: 2, count: 4, points: 3 },
  { type: 'photo', answers: 2, count: 7, points: 3 },
  { type: 'illustration', answers: 2, count: 6, points: 3 },
  { type: 'sign', answers: 1, count: 5, points: 2 },
  { type: 'video', answers: 1, count: 1, points: 5 },
] as const;

export function isCorrect(question: ScorableQuestion, selected: number[]) {
  return question.answers.length === selected.length && question.answers.every(answer => selected.includes(answer));
}

export function pointValue(question: ScorableQuestion) {
  const rule = MOCK_BLUEPRINT.find(rule => rule.type === question.type && rule.answers === question.answers.length);
  return rule?.points ?? 0;
}

export const LICENSE_OPTIONS = [
  { value: '1', label: '1종 보통' },
  { value: '2', label: '2종 보통' },
  { value: 'large', label: '1종 대형' },
  { value: 'special', label: '1종 특수' },
] as const;

export function licenseLabel(license: string) {
  return LICENSE_OPTIONS.find(option => option.value === license)?.label ?? '1종 보통';
}

export function mockQuestionPool<T extends ScorableQuestion>(bank: T[], license: string, includeSpecialty = true): T[] {
  if (includeSpecialty || license === 'large' || license === 'special') return bank;
  return bank.filter(question => !specialtyIds.has(question.id));
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function balancedDraw<T extends MockQuestion>(candidates: T[], count: number): T[] {
  const groups = new Map<string, T[]>();
  for (const question of candidates) {
    const topic = mockTopic(question);
    const group = groups.get(topic) ?? [];
    group.push(question);
    groups.set(topic, group);
  }
  // Systematic randomized rounding: each topic gets floor or ceil of its
  // proportional quota, and all quotas together add up to the required count.
  const buckets = shuffle([...groups.values()]);
  const offset = Math.random();
  const selected: T[] = [];
  let cumulative = 0;
  let drawn = 0;
  for (const bucket of buckets) {
    cumulative += bucket.length;
    const target = Math.min(count, Math.ceil(cumulative * count / candidates.length - offset));
    selected.push(...shuffle(bucket).slice(0, target - drawn));
    drawn = target;
  }
  return shuffle(selected);
}

export function makeMock<T extends MockQuestion>(bank: T[], license = '1', includeSpecialty = true): T[] {
  const pool = mockQuestionPool(bank, license, includeSpecialty);
  return MOCK_BLUEPRINT.flatMap(rule => {
    const candidates = pool.filter(question => question.type === rule.type && question.answers.length === rule.answers);
    if (candidates.length < rule.count) throw new Error(`Insufficient ${rule.type} questions`);
    return balancedDraw(candidates, rule.count);
  });
}

export function calculateScore(questions: ScorableQuestion[], responses: Record<number, number[]>) {
  return questions.reduce((total, question) => total + (isCorrect(question, responses[question.id] ?? []) ? pointValue(question) : 0), 0);
}

export function passThreshold(license: string) { return license === '2' ? 60 : 70; }
