export const STUDY_PROGRESS_KEY = "gcnote-study-progress-v1";

export interface StudySessionData {
  ids: number[];
  title: string;
  totalAvailable?: number;
}

export interface StudyProgress {
  session: StudySessionData;
  currentQuestionId?: number;
  answers: Record<number, number>;
}

export function readStudyProgress(): StudyProgress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STUDY_PROGRESS_KEY);
    if (!raw) return null;
    const progress = JSON.parse(raw) as StudyProgress;
    return Array.isArray(progress.session?.ids) && progress.answers ? progress : null;
  } catch { return null; }
}
