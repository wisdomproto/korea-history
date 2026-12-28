type Side = "B" | "R";

type Loss = {
  initial: number;
  remaining: number;
  unit: "명" | "척";
  approximate?: boolean;
  step?: number;
  finalLabel?: string;
  summary: string;
};

// Reported outcomes, using the same force scopes as CampaignStrength.
// Missing figures stay unknown. Retreat and escape totals are distinguished
// from confirmed destruction and are used only as end-of-scene strengths.
export const campaignLosses: Partial<Record<number, Partial<Record<Side, Loss>>>> = {
  3: {B: {initial: 1500, remaining: 0, unit: "명", approximate: true, step: 50, finalLabel: "전멸 수준", summary: "제2차 금산 전투 · 조헌 의병과 영규 승군 전사 기록"}},
  4: {R: {initial: 30, remaining: 4, unit: "척", approximate: true, summary: "26척 격파 · 30척 기준으로 차감한 추정치"}},
  5: {R: {initial: 73, remaining: 14, unit: "척", summary: "47척 격파 · 12척 나포를 제외한 잔여 함선"}},
  7: {R: {initial: 15000, remaining: 13715, unit: "명", approximate: true, step: 100, summary: "참획 1,285급 기록만 차감 · 전체 피해 미확인"}},
  8: {R: {initial: 30000, remaining: 29870, unit: "명", approximate: true, step: 100, summary: "퇴각 시 참획 130급 기록만 차감 · 전체 피해 미확인"}},
  9: {B: {initial: 5000, remaining: 0, unit: "명", approximate: true, step: 100, finalLabel: "전멸 수준", summary: "수비군 전사 기록에 따른 추정 · 민간인 제외"}},
  10: {B: {initial: 160, remaining: 12, unit: "척", approximate: true, finalLabel: "12척 탈출", summary: "출전 함선과 배설의 탈출 함선 비교 · 전체 생존·전손 수 미확인"}},
  11: {R: {initial: 133, remaining: 102, unit: "척", summary: "31척 격파를 제외한 잔여 함선"}},
  12: {R: {initial: 500, remaining: 50, unit: "척", approximate: true, step: 10, finalLabel: "50여 척 도주", summary: "200여 척 분파·150여 척 파손, 150여 척 퇴각 후 추격전에서 50여 척 도주 기록"}},
};

export function lossProgress(progress: number) {
  const t = Math.max(0, Math.min(1, (progress - .62) / .38));
  return t * t * (3 - 2 * t);
}

export function remainingStrength(loss: Loss, progress: number) {
  const fraction = lossProgress(progress);
  const step = loss.step ?? 1;
  return Math.round((loss.initial - (loss.initial - loss.remaining) * fraction) / step) * step;
}
