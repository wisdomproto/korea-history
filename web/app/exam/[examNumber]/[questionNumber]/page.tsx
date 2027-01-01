import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllQuestionParams, getQuestion, getRelatedQuestionsInEra } from "@/lib/data";
import { getYouTubeTimestamp } from "@/lib/youtube";
import { getRelatedNotes } from "@/lib/notes";
import { questionMeta, questionJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import BreadCrumb from "@/components/BreadCrumb";
import QuestionWithRelatedPanel from "@/components/QuestionWithRelatedPanel";
import QuestionSEOContent from "@/components/QuestionSEOContent";
import QuestionNav from "@/components/QuestionNav";
import QuestionPageFrame from "@/components/QuestionPageFrame";
import ShareButtons from "@/components/ShareButtons";

interface Props {
  params: Promise<{ examNumber: string; questionNumber: string }>;
}

export function generateStaticParams() {
  const params = getAllQuestionParams();
  return params.map((p) => ({
    examNumber: String(p.examNumber),
    questionNumber: String(p.questionNumber),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { examNumber, questionNumber } = await params;
  const data = getQuestion(Number(examNumber), Number(questionNumber));
  if (!data) return {};
  return questionMeta(data.exam, data.question);
}

export default async function QuestionPage({ params }: Props) {
  const { examNumber: enStr, questionNumber: qnStr } = await params;
  const examNumber = Number(enStr);
  const questionNumber = Number(qnStr);

  const data = getQuestion(examNumber, questionNumber);
  if (!data) notFound();

  const { exam, question, totalQuestions } = data;

  const breadcrumbs = [
    { name: "홈", href: "/" },
    { name: "학습하기", href: "/study" },
    { name: `제${examNumber}회`, href: `/exam/${examNumber}/1` },
    {
      name: `${questionNumber}번`,
      href: `/exam/${examNumber}/${questionNumber}`,
    },
  ];

  return (
    <QuestionPageFrame prev={questionNumber>1?`/exam/${examNumber}/${questionNumber-1}`:undefined} next={questionNumber<totalQuestions?`/exam/${examNumber}/${questionNumber+1}`:undefined} list="/exam" finish={`/exam/${examNumber}/result`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(questionJsonLd(exam, question)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)),
        }}
      />

      <BreadCrumb
        items={[
          { label: "학습하기", href: "/study" },
          { label: `제${examNumber}회`, href: `/exam/${examNumber}/1` },
          { label: `${questionNumber}번` },
        ]}
      />

      <QuestionNav examNumber={examNumber} currentQuestion={questionNumber} totalQuestions={totalQuestions}
        title={`한능검 · 제${examNumber}회 ${exam.examType === "advanced" ? "심화" : "기본"}`} listHref="/exam" baseHref={`/exam/${examNumber}`} points={question.points} resultHref={`/exam/${examNumber}/result`}>
        <ShareButtons title={`제${examNumber}회 한능검 ${questionNumber}번 — 정답은?`} description={`${question.era} · ${question.category} | 정답과 해설 보기`} buttonText="문제 풀어보기" />
      </QuestionNav>

      {/* Question card + post-answer 통합 학습 박스 (노트 drawer + SEO 자료 inline) + 영상 (하단) */}
      <QuestionWithRelatedPanel key={question.id}
        nextAction={questionNumber<totalQuestions ? {href:`/exam/${examNumber}/${questionNumber+1}`,label:"다음 문제"} : {href:`/exam/${examNumber}/result`,label:"결과 보기"}}
        question={question}
        exam={exam}
        youtube={getYouTubeTimestamp(examNumber, questionNumber)}
        relatedNotes={getRelatedNotes(question.id)}
      />

      {/* Server-rendered study material — 비-스포일러 본문은 기본 노출, 정답은 접힘.
          크롤러/AdSense 리뷰어가 문제 페이지를 실질 콘텐츠로 인식하게 함. */}
      <QuestionSEOContent
        exam={exam}
        question={question}
        related={getRelatedQuestionsInEra(
          question.era,
          examNumber,
          questionNumber,
          6,
        )}
      />

    </QuestionPageFrame>
  );
}
