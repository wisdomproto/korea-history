/**
 * CBT (자격증/시험) 데이터 fetcher.
 * R2 public URL에서 매니페스트/시험 JSON을 server-side fetch.
 *
 * 데이터 위치:
 *   {R2_PUBLIC_URL}/cbt/{stem}/manifest.json    → CategoryManifest
 *   {R2_PUBLIC_URL}/cbt/{stem}/exams/{examId}.json → CbtExamData
 */

import { mergeNational, nationalExam } from "./national-exams";
import { mergeEstateExams, estateExam } from "./estate-exams";
import { informationCraftManifest } from "./information-craft-exams";
import { securityAssociateManifest } from "./security-associate-exams";
import civilQuestionCorrections from "./civil-question-corrections.json";
import accountingExamDates from "./accounting-exam-dates.json";

const R2_PUBLIC_URL =
  process.env.R2_PUBLIC_URL || "https://pub-777d764118c647a2a715fb0b17072419.r2.dev";

// ===== Types =====

export interface CbtCategory {
  name: string;
  code: string;
  url: string;
  examCount: number;
  questionCount: number;
}

export interface CbtExamMeta {
  exam_id: string;
  label: string;
  date: string;
  question_count: number;
}

export interface CbtCategoryManifest {
  category: CbtCategory;
  exams: CbtExamMeta[];
}

export interface CbtImage {
  url: string;
  local_path: string | null;
}

export interface CbtChoice {
  number: number;
  text: string;
  is_correct: boolean;
  images: CbtImage[] | null;
}

export interface CbtQuestion {
  question_id: string;
  number: number;
  text: string;
  images: CbtImage[] | null;
  choices: CbtChoice[];
  correct_answer: number;
  answer_rate: number | null;
  explanation: string | null;
  choiceReasons?: string[];
  originalText?: string;
  answerSource?: string;
  sourceUrl?: string;
}

export interface CbtExamData {
  exam_id: string;
  label: string;
  date: string;
  url: string;
  question_count: number;
  questions: CbtQuestion[];
}

// ===== Fetchers =====

function buildUrl(stem: string, suffix: string): string {
  // R2 keys are URL-encoded for Korean characters
  return `${R2_PUBLIC_URL}/cbt/${encodeURIComponent(stem)}/${suffix}`;
}

/**
 * CBT 시험 카테고리의 매니페스트 (회차 목록).
 */
export async function getCbtManifest(stem: string): Promise<CbtCategoryManifest | null> {
  return informationCraftManifest(stem) ?? securityAssociateManifest(stem) ?? mergeEstateExams(stem, mergeNational(stem, await remoteManifest(stem)));
}

async function remoteManifest(stem: string): Promise<CbtCategoryManifest | null> {
  const url = buildUrl(stem, "manifest.json");
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      console.warn(`[CBT] manifest ${stem} → ${res.status}`);
      return null;
    }
    const manifest = (await res.json()) as CbtCategoryManifest;
    manifest.exams = manifest.exams.map(correctExamDate);
    return manifest;
  } catch (err) {
    console.error(`[CBT] manifest ${stem} fetch error:`, err);
    return null;
  }
}

// The source mistyped the month as 26. Seoul's 2016-369 notice confirms June 25.
function correctExamDate<T extends CbtExamMeta>(exam: T): T {
  const accountingRound = /^h([1-4])110(\d{2,3})00$/.exec(exam.exam_id);
  if (accountingRound) {
    const round = Number(accountingRound[2]);
    const names = ["전산회계 1급", "전산회계 2급", "전산세무 2급", "전산세무 1급"];
    const date = (accountingExamDates as Record<string,string>)[String(round)] ?? "";
    return {...exam, date, label: `${names[Number(accountingRound[1])-1]} 제${round}회${date ? ` (${date})` : ""}`};
  }
  // The source used the 2011 real-estate results date instead of the exam date.
  // https://www.goesan.go.kr/gsat/selectBbsNttView.do?bbsNo=190&integrDeptCode=&key=802&nttNo=29183
  if (/^g[12]20111123$/.test(exam.exam_id)) return {...exam,date:"2011-10-23",label:exam.label.replace("2011-11-23","2011-10-23")};
  if (exam.exam_id !== "v920162625") return exam;
  return {...exam, date: "2016-06-25", label: exam.label.replace("1970-01-01", "2016-06-25")};
}

/**
 * 원본 cbtbank.kr 이미지가 외부 hot-link을 모두 403으로 차단하므로,
 * local_path를 기반으로 R2 미러 URL로 교체.
 *
 * local_path 형식 (Windows에서 다운로드): "images\\cz\\cz20250405\\cz20250405m1.gif"
 * R2 key:                                  "cbt-images/cz/cz20250405/cz20250405m1.gif"
 */
function rewriteImg(img: CbtImage): CbtImage {
  if (!img.local_path) return img;
  const rel = img.local_path.replace(/\\/g, "/").replace(/^images\//, "");
  return { ...img, url: `${R2_PUBLIC_URL}/cbt-images/${rel}` };
}

function rewriteImageUrls(data: CbtExamData): CbtExamData {
  return {
    ...data,
    questions: data.questions.map((q) => ({
      ...q,
      images: q.images?.map(rewriteImg) ?? null,
      choices: q.choices.map((c) => ({
        ...c,
        images: c.images?.map(rewriteImg) ?? null,
      })),
    })),
  };
}

/**
 * CBT 시험 한 회차의 전체 문제.
 * 이미지 URL은 R2 미러로 자동 교체 (cbtbank.kr 403 차단 우회).
 */
export async function getCbtExam(stem: string, examId: string): Promise<CbtExamData | null> {
  const local = estateExam(stem, examId) ?? nationalExam(stem, examId);
  if (local) return local;
  const url = buildUrl(stem, `exams/${examId}.json`);
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      console.warn(`[CBT] exam ${stem}/${examId} → ${res.status}`);
      return null;
    }
    const data = correctExamDate((await res.json()) as CbtExamData);
    data.questions = data.questions.map(question => {
      const correction = (civilQuestionCorrections as Record<string, {choices: CbtChoice[]; correct_answer: number; text?: string; images?: CbtImage[] | null}>)[question.question_id];
      return correction ? {...question, text: correction.text ?? question.text, images: correction.images === undefined ? question.images : correction.images, choices: correction.choices, correct_answer: correction.correct_answer} : question;
    });
    return rewriteImageUrls(data);
  } catch (err) {
    console.error(`[CBT] exam ${stem}/${examId} fetch error:`, err);
    return null;
  }
}

/**
 * 시험-회차 메타만 (해당 examId의 exam_id, label, date 등). exams 배열 안에서 찾음.
 */
export async function getCbtExamMeta(
  stem: string,
  examId: string,
): Promise<CbtExamMeta | null> {
  const manifest = await getCbtManifest(stem);
  return manifest?.exams.find((e) => e.exam_id === examId) ?? null;
}
