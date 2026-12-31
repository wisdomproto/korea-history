import manifest from "./information-craft-exams.json";
import type { CbtCategoryManifest, CbtExamMeta } from "./cbt-data";

const stem = "정보처리기능사";
const exams = Object.values(manifest) as (CbtExamMeta & { url: string })[];

export function informationCraftManifest(category: string): CbtCategoryManifest | null {
  if (category !== stem) return null;
  return {
    category: {
      name: stem,
      code: "j1",
      url: "https://cbtkorea.kr/CBT-list/정보처리기능사-list.html",
      examCount: exams.length,
      questionCount: exams.reduce((sum, paper) => sum + paper.question_count, 0),
    },
    exams,
  };
}

export function informationCraftExamUrl(category: string, examId: string): string | null {
  if (category !== stem) return null;
  return exams.find(paper => paper.exam_id === examId)?.url ?? null;
}
