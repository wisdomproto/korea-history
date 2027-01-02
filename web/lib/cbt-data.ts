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
import { mergeOfficialCbt, officialCbtExam } from "./official-cbt-exams";
import { informationCraftManifest } from "./information-craft-exams";
import { securityAssociateManifest } from "./security-associate-exams";
import civilQuestionCorrections from "./civil-question-corrections.json";
import accountingExamDates from "./accounting-exam-dates.json";
import accountingReviewNotices from "./accounting-review-notices.json";
import diatAnswerCorrections from "./diat-answer-corrections.json";
import diatAdjudications from "../scripts/diat-adjudicated-review.json";
import cookingReviewNotices from "./cooking-review-notices.json";
import bakingReviewNotices from "../scripts/cert-baking-source-notices.json";
import { restoreCertificateQuestion } from "./certificate-training-restoration";
import { createHash } from "node:crypto";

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
  points?: number;
  acceptedAnswers?: number[];
  answer_rate: number | null;
  explanation: string | null;
  choiceReasons?: string[];
  originalText?: string;
  answerSource?: string;
  sourceUrl?: string;
  reviewNotice?: { message: string; sourceUrl?: string; detail?: string };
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
  return mergeOfficialCbt(stem, informationCraftManifest(stem) ?? securityAssociateManifest(stem) ?? mergeEstateExams(stem, mergeNational(stem, await remoteManifest(stem))));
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
export async function getCbtExam(stem: string, examId: string, { archiveDiatSource = false, archiveSource = archiveDiatSource }: { archiveDiatSource?: boolean; archiveSource?: boolean } = {}): Promise<CbtExamData | null> {
  const local = officialCbtExam(stem, examId) ?? estateExam(stem, examId) ?? nationalExam(stem, examId);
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
      const restored = !archiveSource && restoreCertificateQuestion(stem, examId, question);
      if (restored) return restored;
      const diatCorrection = (diatAnswerCorrections as Record<string, {
        runtimeFingerprint: string; archivedAnswer: number; answer: number;
        choiceReasons: string[]; sourceUrl: string;
      }>)[question.question_id];
      if (diatCorrection && /^diat-/.test(stem) && !archiveSource) {
        const fingerprint = createHash("sha256").update(JSON.stringify([question.text, question.images, question.choices, question.correct_answer])).digest("hex");
        if (fingerprint === diatCorrection.runtimeFingerprint && question.correct_answer === diatCorrection.archivedAnswer) {
          return {
            ...question,
            correct_answer: diatCorrection.answer,
            choices: question.choices.map(choice => ({ ...choice, is_correct: choice.number === diatCorrection.answer })),
            explanation: "보관 기출 정답 오류를 동일 지문·선지 대조와 개별 검수로 정정했습니다.\n" + diatCorrection.choiceReasons.map((reason, index) => "①②③④"[index] + " " + reason).join("\n"),
            choiceReasons: diatCorrection.choiceReasons,
            reviewNotice: { message: "보관 정답 오류를 동일 지문·선지 대조와 개별 검수로 정정했습니다. 공식 정답지는 확인하지 못했습니다.", sourceUrl: diatCorrection.sourceUrl },
            answer_rate: null,
          };
        }
      }
      if (/^diat-/.test(stem) && !archiveSource) {
        const adjudication = diatAdjudications.find(record =>
          record.id.replace(":", "-") === question.question_id && !record.adjudication.startsWith("archived-key-supported"));
        if (adjudication) {
          const fingerprint = createHash("sha256").update(JSON.stringify([question.text, question.images?.map(rewriteImg) ?? null,
            question.choices.map(choice => ({ ...choice, images: choice.images?.map(rewriteImg) ?? null })), question.correct_answer])).digest("hex");
          if (fingerprint === adjudication.hash) {
            return {
              ...question,
              answer_rate: null,
              reviewNotice: { message: "출제 표현 또는 보관 정답에 모호함이 있어 학습·검수 참고용으로 확인하세요. " + adjudication.source_dates, sourceUrl: adjudication.sources[0] },
              choiceReasons: adjudication.reasons,
              explanation: adjudication.reasons.map((reason, index) => "①②③④"[index] + " " + reason).join("\n"),
            };
          }
        }
      }
      if (/^전산(?:회계|세무)-[12]급$/.test(stem) && !archiveSource) {
        const notice = (accountingReviewNotices as Record<string, {
          fingerprint: string; archivedAnswer: number; message: string; sources: string[]; choiceReasons: string[];
          adjudicatedAnswers: number[]; sourceReportedAnswers: number[]; conditionalAnswer?: number;
        }>)[question.question_id];
        if (notice && notice.archivedAnswer === question.correct_answer) {
          const images = (values: CbtImage[] | null) => (values ?? []).map(value => value.local_path ?? value.url);
          const fingerprint = createHash("sha256").update(JSON.stringify([
            question.text, images(question.images),
            question.choices.map(choice => [choice.number, choice.text, images(choice.images)]), question.correct_answer,
          ])).digest("hex");
          if (fingerprint === notice.fingerprint) {
            const reported = notice.sourceReportedAnswers.length ? `원문 정답 처리 ${notice.sourceReportedAnswers.join("·")}번. ` : "";
            const reviewed = notice.adjudicatedAnswers.length ? `검수 판단 ${notice.adjudicatedAnswers.join("·")}번. ` : "단일 정답을 확정하기 어려운 문항입니다. ";
            return {
              ...question,
              answer_rate: null,
              reviewNotice: { message: "기출 훈련에서는 제외했습니다. " + reported + reviewed + notice.message, sourceUrl: notice.sources[0] },
              choiceReasons: notice.choiceReasons,
              explanation: notice.choiceReasons.map((reason, index) => "①②③④"[index] + " " + reason).join("\n"),
            };
          }
        }
      }
      if (stem === "한식조리기능사" && !archiveSource) {
        const notice = (cookingReviewNotices as Record<string, {
          fingerprint: string; archivedAnswer: number; message: string; sources: string[]; choiceReasons: string[];
        }>)[question.question_id];
        if (notice && notice.archivedAnswer === question.correct_answer) {
          const images = (values: CbtImage[] | null) => (values ?? []).map(value => value.local_path ?? value.url);
          const fingerprint=createHash("sha256").update(JSON.stringify([
            question.text, images(question.images),
            question.choices.map(choice => [choice.number, choice.text, images(choice.images)]), question.correct_answer,
          ])).digest("hex");
          if (fingerprint === notice.fingerprint) {
            return {
              ...question,
              answer_rate: null,
              reviewNotice: { message: notice.message, sourceUrl: notice.sources[0] },
              choiceReasons: notice.choiceReasons,
              explanation: notice.choiceReasons.map((reason, index) => "①②③④"[index] + " " + reason).join("\n"),
            };
          }
        }
      }
      if ((stem === "제과기능사" || stem === "제빵기능사") && !archiveSource) {
        const notice = (bakingReviewNotices as Record<string, {
          fingerprint: string; sourceAnswer: number; clarification: string; choiceReasons: string[]; references: string[];
          correctionEvidence?: { corroboratedChoices?: string[]; corroboratedAnswer?: number; corroboratedChoiceReasons?: string[] };
        }>)[`${examId}:${question.number}`];
        if (notice && question.correct_answer === notice.sourceAnswer) {
          const fingerprint = createHash("sha256").update(JSON.stringify([question.text, question.choices.map(choice => choice.text ?? "")])).digest("hex");
          if (fingerprint === notice.fingerprint) {
            const corrected = notice.correctionEvidence;
            if (corrected?.corroboratedChoices?.length === 4 && corrected.corroboratedAnswer && corrected.corroboratedChoiceReasons?.length === 4) {
              const answer = corrected.corroboratedAnswer;
              const reasons = corrected.corroboratedChoiceReasons;
              return {
                ...question,
                correct_answer: answer,
                choices: question.choices.map((choice, index) => ({ ...choice, text: corrected.corroboratedChoices![index], is_correct: choice.number === answer })),
                choiceReasons: reasons,
                explanation: reasons.map((reason, index) => "①②③④"[index] + " " + reason).join("\n"),
                reviewNotice: { message: "복수의 동일 회차 자료와 개별 검수로 보관 선지를 정정했습니다.", sourceUrl: notice.references[0] },
                answer_rate: null,
              };
            }
            return {
              ...question,
              answer_rate: null,
              reviewNotice: { message: notice.clarification, sourceUrl: notice.references[0] },
              choiceReasons: notice.choiceReasons,
              explanation: notice.choiceReasons.map((reason, index) => "①②③④"[index] + " " + reason).join("\n"),
            };
          }
        }
      }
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
