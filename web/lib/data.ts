import fs from "fs";
import path from "path";
import { withMissingChoices } from "./exam-choice-sources";
import { ExamFile, Exam, Question, Era } from "./types";

/**
 * Data is read from .data-cache/ (populated by scripts/fetch-data.ts prebuild).
 * Falls back to ../data/questions/ for local dev without R2 and includes
 * newer bundled exams that have not reached the R2 manifest yet.
 */
const CACHE_DIR = path.join(process.cwd(), ".data-cache");
const LOCAL_DIR = path.join(process.cwd(), "..", "data", "questions");
const DATA_DIR = fs.existsSync(CACHE_DIR) ? CACHE_DIR : LOCAL_DIR;
const USE_CACHE = DATA_DIR === CACHE_DIR;

const ERA_ORDER: Era[] = [
  "선사·고조선",
  "삼국",
  "남북국",
  "고려",
  "조선 전기",
  "조선 후기",
  "근대",
  "현대",
];

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function getExamNumbers(): number[] {
  const localNumbers = fs.existsSync(LOCAL_DIR)
    ? fs.readdirSync(LOCAL_DIR)
        .filter((f) => /^exam-\d+\.json$/.test(f))
        .map((f) => Number(f.slice(5, -5)))
    : [];
  if (USE_CACHE) {
    const manifest = readJson<{ exams: { examNumber: number }[] }>(
      path.join(CACHE_DIR, "manifest.json")
    );
    const cachedNumbers = manifest.exams.map((e) => e.examNumber);
    const latestCached = Math.max(...cachedNumbers);
    return [...cachedNumbers, ...localNumbers.filter((n) => n > latestCached)];
  }
  return localNumbers;
}

function examFilePath(examNumber: number): string {
  const fileName = `exam-${examNumber}.json`;
  const cachedPath = path.join(DATA_DIR, fileName);
  return fs.existsSync(cachedPath) ? cachedPath : path.join(LOCAL_DIR, fileName);
}

function readExamFile(examNumber: number): ExamFile {
  const filePath = examFilePath(examNumber);
  const data = readJson<ExamFile>(filePath);
  const localPath = path.join(LOCAL_DIR, `exam-${examNumber}.json`);
  const local = filePath !== localPath && fs.existsSync(localPath) ? readJson<ExamFile>(localPath) : undefined;
  const bundled = new Map(local?.questions.map(q => [q.id, q]));
  return { ...data, questions: data.questions.map(q => {
    const source = bundled.get(q.id);
    if (source?.officialCorrection) return withMissingChoices(source);
    // An older R2 copy may still have just an answer key. Preserve edited
    // explanations, and never pair an explanation with a different answer.
    if (source?.explanation && source.correctAnswer === q.correctAnswer &&
        !source.explanation.startsWith("공식 정답표") &&
        (!q.explanation?.trim() || q.explanation.startsWith("공식 정답표"))) {
      return withMissingChoices({...q, explanation:source.explanation,
        keywords:q.keywords?.length ? q.keywords : source.keywords});
    }
    return withMissingChoices(q);
  }) };
}

/** Get all exam files sorted by examNumber descending (newest first). */
export function getAllExams(): ExamFile[] {
  const numbers = getExamNumbers();
  const exams = numbers.map((n) => readExamFile(n));
  exams.sort((a, b) => b.exam.examNumber - a.exam.examNumber);
  return exams;
}

/** Get a single exam by examNumber. */
export function getExamByNumber(examNumber: number): ExamFile | null {
  const filePath = examFilePath(examNumber);
  if (!fs.existsSync(filePath)) return null;
  return readExamFile(examNumber);
}

/** Get all exam numbers that have data files, sorted descending. */
export function getAllExamNumbers(): number[] {
  return getExamNumbers().sort((a, b) => b - a);
}

/** Get a specific question from an exam. */
export function getQuestion(
  examNumber: number,
  questionNumber: number
): { exam: Exam; question: Question; totalQuestions: number } | null {
  const examFile = getExamByNumber(examNumber);
  if (!examFile) return null;

  const question = examFile.questions.find(
    (q) => q.questionNumber === questionNumber
  );
  if (!question) return null;

  return {
    exam: examFile.exam,
    question,
    totalQuestions: examFile.questions.length,
  };
}

type QuestionSummary = {
  examNumber: number;
  questionNumber: number;
  content: string;
  points: number;
};

/** Get questions grouped by era with counts. */
export function getQuestionsByEra(): {
  era: Era;
  count: number;
  questions: QuestionSummary[];
}[] {
  const allExams = getAllExams();
  const eraMap = new Map<string, QuestionSummary[]>();

  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      if (!eraMap.has(q.era)) eraMap.set(q.era, []);
      eraMap.get(q.era)!.push({
        examNumber: exam.examNumber,
        questionNumber: q.questionNumber,
        content: q.content,
        points: q.points,
      });
    }
  }

  return ERA_ORDER.map((era) => ({
    era,
    count: eraMap.get(era)?.length || 0,
    questions: eraMap.get(era) || [],
  }));
}

const CATEGORY_ORDER = ["정치", "경제", "사회", "문화"] as const;

/** Get questions grouped by category with counts. */
export function getQuestionsByCategory(): {
  category: string;
  count: number;
  questions: QuestionSummary[];
}[] {
  const allExams = getAllExams();
  const catMap = new Map<string, QuestionSummary[]>();

  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      if (!catMap.has(q.category)) catMap.set(q.category, []);
      catMap.get(q.category)!.push({
        examNumber: exam.examNumber,
        questionNumber: q.questionNumber,
        content: q.content,
        points: q.points,
      });
    }
  }

  return CATEGORY_ORDER.map((cat) => ({
    category: cat,
    count: catMap.get(cat)?.length || 0,
    questions: catMap.get(cat) || [],
  }));
}

/** Get all keywords with question counts + era, sorted by count desc. */
export function getAllKeywords(): {
  keyword: string;
  questionIds: number[];
  era: string;
}[] {
  const kwPath = path.join(DATA_DIR, "keywords.json");
  const raw = fs.existsSync(kwPath)
    ? readJson<{ keywords?: Record<string, number[]> } | Record<string, number[]>>(kwPath)
    : {};
  const kwData: Record<string, number[]> = (raw as any).keywords || raw;

  // Build era lookup
  const allExams = getAllExams();
  const eraLookup = new Map<number, string>();
  const correctedIds = new Set(allExams.flatMap(({ questions }) => questions.filter(q => q.officialCorrection).map(q => q.id)));
  for (const [keyword, ids] of Object.entries(kwData)) {
    kwData[keyword] = ids.filter(id => !correctedIds.has(id));
  }
  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      eraLookup.set(exam.examNumber * 1000 + q.questionNumber, q.era);
      if (q.fullQuestionImage || q.officialCorrection) {
        for (const keyword of q.keywords ?? []) {
          const ids = kwData[keyword] ??= [];
          if (!ids.includes(q.id)) ids.push(q.id);
        }
      }
    }
  }

  return Object.entries(kwData)
    .filter(([, questionIds]) => questionIds.length > 0)
    .map(([keyword, questionIds]) => {
      const firstQid = questionIds[0];
      const era = eraLookup.get(firstQid) || "기타";
      return { keyword, questionIds, era };
    })
    .sort((a, b) => b.questionIds.length - a.questionIds.length);
}

/** Get questions for a specific keyword. */
export function getQuestionsByKeyword(
  keyword: string
): { examNumber: number; questionNumber: number; content: string; points: number; era: string }[] {
  const keywords = getAllKeywords();
  const entry = keywords.find((k) => k.keyword === keyword);
  if (!entry) return [];

  return entry.questionIds
    .map((qId) => {
      const examNumber = Math.floor(qId / 1000);
      const questionNumber = qId % 1000;
      const data = getQuestion(examNumber, questionNumber);
      if (!data) return null;
      return {
        examNumber: data.exam.examNumber,
        questionNumber: data.question.questionNumber,
        content: data.question.content,
        points: data.question.points,
        era: data.question.era,
      };
    })
    .filter(Boolean) as { examNumber: number; questionNumber: number; content: string; points: number; era: string }[];
}

/** Bulk-resolve question IDs from cached exam data. */
export function getQuestionsByIds(
  questionIds: number[]
): { examNumber: number; questionNumber: number; content: string; points: number; era: string }[] {
  const allExams = getAllExams();
  const lookup = new Map<number, { examNumber: number; questionNumber: number; content: string; points: number; era: string }>();
  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      lookup.set(exam.examNumber * 1000 + q.questionNumber, {
        examNumber: exam.examNumber,
        questionNumber: q.questionNumber,
        content: q.content,
        points: q.points,
        era: q.era,
      });
    }
  }
  return questionIds.map((qId) => lookup.get(qId)).filter(Boolean) as any[];
}

/** Get era×category cross-tabulation for custom study selector. */
export function getEraCategoryCounts(): {
  eras: Era[];
  categories: string[];
  /** counts[era][category] = number of questions */
  counts: Record<string, Record<string, number>>;
  /** questionIds[era][category] = [examNumber*1000+questionNumber, ...] */
  questionIds: Record<string, Record<string, number[]>>;
  totalByEra: Record<string, number>;
  totalByCategory: Record<string, number>;
} {
  const allExams = getAllExams();
  const counts: Record<string, Record<string, number>> = {};
  const questionIds: Record<string, Record<string, number[]>> = {};
  const totalByEra: Record<string, number> = {};
  const totalByCategory: Record<string, number> = {};

  for (const era of ERA_ORDER) {
    counts[era] = {};
    questionIds[era] = {};
    totalByEra[era] = 0;
    for (const cat of CATEGORY_ORDER) {
      counts[era][cat] = 0;
      questionIds[era][cat] = [];
    }
  }
  for (const cat of CATEGORY_ORDER) {
    totalByCategory[cat] = 0;
  }

  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      const qId = exam.examNumber * 1000 + q.questionNumber;
      if (counts[q.era] && counts[q.era][q.category] !== undefined) {
        counts[q.era][q.category]++;
        questionIds[q.era][q.category].push(qId);
        totalByEra[q.era]++;
        totalByCategory[q.category]++;
      }
    }
  }

  return {
    eras: [...ERA_ORDER],
    categories: [...CATEGORY_ORDER],
    counts,
    questionIds,
    totalByEra,
    totalByCategory,
  };
}

/** Get full Question objects by composite IDs (examNumber*1000+questionNumber). */
export function getFullQuestionsByIds(
  ids: number[]
): { question: Question; examNumber: number }[] {
  const allExams = getAllExams();
  const lookup = new Map<number, { question: Question; examNumber: number }>();
  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      lookup.set(exam.examNumber * 1000 + q.questionNumber, {
        question: q,
        examNumber: exam.examNumber,
      });
    }
  }
  return ids.map((id) => lookup.get(id)).filter(Boolean) as { question: Question; examNumber: number }[];
}

/** Get N questions from the same era as the reference question (for SEO "related" links). */
export function getRelatedQuestionsInEra(
  era: string,
  excludeExam: number,
  excludeQuestion: number,
  limit: number = 6
): { examNumber: number; questionNumber: number; content: string }[] {
  const allExams = getAllExams();
  const results: { examNumber: number; questionNumber: number; content: string }[] = [];

  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      if (q.era !== era) continue;
      if (exam.examNumber === excludeExam && q.questionNumber === excludeQuestion) continue;
      results.push({
        examNumber: exam.examNumber,
        questionNumber: q.questionNumber,
        content: q.content,
      });
      if (results.length >= limit * 3) break;
    }
    if (results.length >= limit * 3) break;
  }

  // Stable pick: evenly spaced sample so different pages get varied links
  const step = Math.max(1, Math.floor(results.length / limit));
  return results.filter((_, i) => i % step === 0).slice(0, limit);
}

/** Get all questions across all exams (for sitemap / static params). */
export function getAllQuestionParams(): {
  examNumber: number;
  questionNumber: number;
}[] {
  const allExams = getAllExams();
  const params: { examNumber: number; questionNumber: number }[] = [];

  for (const { exam, questions } of allExams) {
    for (const q of questions) {
      params.push({
        examNumber: exam.examNumber,
        questionNumber: q.questionNumber,
      });
    }
  }

  return params;
}
