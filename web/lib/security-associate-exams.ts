import metadata from "./security-associate-exams.json";
import type { CbtCategoryManifest } from "./cbt-data";

export const SECURITY_ASSOCIATE_STEM = "정보보안산업기사";
export const SECURITY_ASSOCIATE_SUBJECTS = ["시스템 보안", "네트워크 보안", "애플리케이션 보안", "정보보안 일반"];

type SourcePage = { from: number; to: number; url: string };
type ArchiveRound = { exam_id: string; label: string; date: string; question_count: number; pages: SourcePage[] };
const rounds = metadata as ArchiveRound[];

export function securityAssociateManifest(stem: string): CbtCategoryManifest | null {
  if (stem !== SECURITY_ASSOCIATE_STEM) return null;
  return {
    category: { name: stem, code: "security-associate", url: "https://cbt.algisa.com/bank/exam_list.jsp?cid=231&iid=135", examCount: rounds.length, questionCount: rounds.reduce((sum, round) => sum + round.question_count, 0) },
    exams: rounds.map(({ exam_id, label, date, question_count }) => ({ exam_id, label, date, question_count })),
  };
}

export function securityAssociateRound(stem: string, examId: string): ArchiveRound | undefined {
  return stem === SECURITY_ASSOCIATE_STEM ? rounds.find(round => round.exam_id === examId) : undefined;
}

export function securityAssociateQuestionUrl(stem: string, examId: string, number: number): string | null {
  return securityAssociateRound(stem, examId)?.pages.find(page => page.from <= number && number <= page.to)?.url ?? null;
}
