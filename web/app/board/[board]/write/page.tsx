import { notFound } from "next/navigation";
import WriteForm from "./WriteForm";

const BOARD_META: Record<string, string> = {
  free: "자유 게시판",
  suggestion: "건의 게시판",
  notice: "공지사항",
};

interface Props {
  params: Promise<{ board: string }>;
  searchParams: Promise<{ examNumber?: string; questionNumber?: string }>;
}

export default async function WritePage({ params, searchParams }: Props) {
  const { board } = await params;
  if (!BOARD_META[board]) notFound();

  const { examNumber, questionNumber } = await searchParams;
  const isReport = board === "suggestion" && /^\d{1,3}$/.test(examNumber || "") && /^\d{1,2}$/.test(questionNumber || "");
  const reportTitle = isReport ? `한능검 제${examNumber}회 ${questionNumber}번 오류 제보` : "";
  const reportContent = isReport ? `문제: /exam/${examNumber}/${questionNumber}\n\n오류 내용: ` : "";
  return <WriteForm board={board} label={BOARD_META[board]} initialTitle={reportTitle} initialContent={reportContent} />;
}
