/**
 * CBT (자격증/직렬과목) 데이터 → 한능검 Question/Exam 형태로 변환.
 * QuestionCard / QuestionWithTracking 같은 한능검 모듈을 그대로 재사용 가능하게 함.
 */
import type { CbtQuestion, CbtExamMeta } from "./cbt-data";
import type { Question, Exam, Era, Category } from "./types";
import {nationalArchiveExplanations} from "./national-study-examples";
import civilKoreanReviews from "./civil-korean-reviewed-explanations.json";
import civilEnglishReviews from "./civil-english-reviewed-explanations.json";
import civilAdminLawReviews from "./civil-admin-law-reviewed-explanations.json";
import civilAdminScienceReviews from "./civil-admin-science-reviewed-explanations.json";
import civilCriminalLawReviews from "./civil-criminal-law-reviewed-explanations.json";
import civilPriorityReviews from "./civil-priority-reviewed-explanations.json";
import civilWelfareReviews from "./civil-social-welfare-reviewed-explanations.json";
import civilProcedureReviews from "./civil-criminal-procedure-reviewed-explanations.json";
import nationalKoreanReviews from "./national-korean-question-reviews.json";

/**
 * 문자열 hash → 32-bit positive integer (questionId 안정적 부여).
 */
function hashId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * CBT label에서 회차 번호 추출 (예: "공인중개사 1차 (2024-10-26)" → 24).
 * 추출 못하면 0.
 */
function extractExamNumber(label: string, examId: string): number {
  const accountingRound = /^h[1-4]110(\d{2,3})00$/.exec(examId);
  if (accountingRound) return Number(accountingRound[1]);
  const nationalDate = /^(?:g3|w9|cy|cz)(20\d{6})$/.exec(examId);
  if (nationalDate) return Number(nationalDate[1]);
  // examId 형태가 g120241026 같은 패턴이면 마지막 8자 (날짜) 제외 앞 1~2자
  const m = examId.match(/[a-z](\d+)/);
  if (m) return parseInt(m[1].slice(0, 2), 10);
  const labelMatch = label.match(/(\d+)\s*회차?/);
  if (labelMatch) return parseInt(labelMatch[1], 10);
  return 0;
}

export function adaptCbtQuestion(q: CbtQuestion, examInternalId: number): Question {
  const nationalId=/^((?:g3|w9)\d{8})-\d+$/.exec(q.question_id)?.[1];
  const reviewed=nationalId?nationalArchiveExplanations[nationalId+":"+q.number]:undefined;
  const lawReview=(civilAdminLawReviews as Record<string,{answer:number;reasons:string[]}>)[q.question_id];
  const scienceReview=(civilAdminScienceReviews as Record<string,{answer:number;reasons:string[]}>)[q.question_id];
  const criminalReview=(civilCriminalLawReviews as Record<string,{answer:number;reasons:string[]}>)[q.question_id];
  const procedureReview=(civilProcedureReviews as Record<string,{answer:number;reasons:string[]}>)[q.question_id];
  const welfareReview=(civilWelfareReviews as Record<string,{answer:number;reasons:string[]}>)[q.question_id];
  const priorityReview=(civilPriorityReviews as Record<string,{answer:number;reasons:string[]}>)[q.question_id];
  const corrected=priorityReview?.answer===q.correct_answer?priorityReview.reasons:welfareReview?.answer===q.correct_answer?welfareReview.reasons:procedureReview?.answer===q.correct_answer?procedureReview.reasons:criminalReview?.answer===q.correct_answer?criminalReview.reasons:scienceReview?.answer===q.correct_answer?scienceReview.reasons:lawReview?.answer===q.correct_answer?lawReview.reasons:reviewed?.answer===q.correct_answer?reviewed.reasons:undefined;
  const koreanReview=(civilKoreanReviews as Record<string,string>)[q.question_id]
    ?? (nationalKoreanReviews as Record<string,{summary:string}>)[nationalId+":"+q.number]?.summary;
  const englishReview=(civilEnglishReviews as Record<string,string>)[q.question_id];
  const languageReview=koreanReview??(q.choiceReasons?.length?undefined:englishReview);
  // CBT는 4지선다도 있고 5지선다도 있음. 한능검 type은 5-tuple 강제.
  // 빈 문자열로 패딩해서 type 만족.
  const choiceTexts = q.choices.map((c) => c.text || "");
  while (choiceTexts.length < 5) choiceTexts.push("");
  const choices: [string, string, string, string, string] = [
    choiceTexts[0], choiceTexts[1], choiceTexts[2], choiceTexts[3], choiceTexts[4],
  ];

  // Keep the first image for existing callers and retain every source image.
  const choiceImageUrls = q.choices.map((c) => [...new Set(c.images?.map(image => image.url) ?? [])]);
  const choiceImages: (string | null)[] = q.choices.map((c) =>
    c.images && c.images.length > 0 ? c.images[0].url : null,
  );
  while (choiceImages.length < 5) choiceImages.push(null);

  const correctedPassage = q.question_id === "h620070414-17" ? [
    "ㄱ. 버스운전자에게는 전날 밤 주차해 둔 버스를 그 다음 날 아침에 출발하기에 앞서 차체 밑에 장애물이 있는지 여부를 확인할 주의의무가 있다.",
    "ㄴ. 특수공무집행방해치상죄는 상해결과에 대해 예견할 수 있었음에도 불구하고 예견하지 못한 경우는 물론이고 상해에 대한 고의가 있는 경우도 포함하는 부진정 결과적 가중범이다.",
    "ㄷ. 강도가 베개로 피해자의 머리 부분을 약 3분간 누르던 중 피해자가 저항을 멈추고 사지가 늘어졌음에도 계속하여 누른 행위에는 살해의 고의가 인정될 수 있다.",
    "ㄹ. 하나의 부작위가 작위에 의한 법익 침해와 동등한 형법적 가치가 있는 것이어서 범죄의 실행 행위로 평가 받을 만한 것이라면 작위에 의한 실행 행위와 동일하게 부작위범으로 처벌할 수 있다.",
  ].join("\n\n") : undefined;
  const psat = /^(qd|qe|qc)(20\d{2})\d{4}-(\d+)$/.exec(q.question_id);
  const missingSharedPassage = psat && q.text.includes("공통지문 문제")
    ? {url: `https://alltests.ai.kr/psat/${psat[2]}-g5-${psat[1] === "qd" ? "verbal" : psat[1] === "qe" ? "data" : "situation"}${psat[2] === "2013" ? "-2" : ""}/${psat[1] === "qc" ? `#q${Number(psat[3]) - 1}` : ""}`, originalNumber: Number(psat[3])}
    : undefined;
  return {
    id: hashId(q.question_id),
    examId: examInternalId,
    questionNumber: q.number,
    content: q.text || "",
    imageUrl: !correctedPassage && q.images && q.images.length > 0 ? q.images[0].url : undefined,
    imageUrls: correctedPassage ? undefined : [...new Set(q.images?.map(image => image.url) ?? [])],
    choices,
    choiceImages,
    choiceImageUrls,
    correctAnswer: q.correct_answer,
    acceptedAnswers: q.acceptedAnswers,
    passage: correctedPassage ?? q.originalText,
    fullQuestionImage: !correctedPassage && !!q.originalText,
    choiceReasons: corrected??(languageReview?undefined:q.choiceReasons),
    answerSource: q.answerSource,
    sourceUrl: q.sourceUrl,
    reviewNotice: q.reviewNotice,
    missingSharedPassage,
    choiceCount: q.choices.length,
    points: q.points ?? (q.sourceUrl?.includes("q-net.or.kr") ? 2.5 : q.originalText ? 5 : 2),
    era: "근대" as Era, // CBT에는 없음 (UI에 표시되어도 의미 없으므로 dummy)
    category: "정치" as Category, // dummy
    difficulty: 2,
    explanation: corrected?corrected.map((reason,i)=>"①②③④⑤"[i]+" "+reason).join("\n"):
      languageReview ?? (q.explanation && !/^\s*\d+\s*$/.test(q.explanation) ? q.explanation : undefined),
  };
}

export function adaptCbtExamMeta(meta: CbtExamMeta): Exam {
  return {
    id: hashId(meta.exam_id),
    examNumber: extractExamNumber(meta.label, meta.exam_id),
    name: meta.label,
    examDate: meta.date,
    examType: "advanced",
    totalQuestions: meta.question_count,
    timeLimitMinutes: 60,
    isFree: true,
  };
}
