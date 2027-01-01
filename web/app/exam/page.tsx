import PdfPromo from "@/components/PdfPromo";
import ExamCover from "@/components/ExamCover";
import Link from "next/link";
import { Metadata } from "next";
import { getAllExams } from "@/lib/data";
import BreadCrumb from "@/components/BreadCrumb";
import RoundList, { type RoundListItem } from "@/components/RoundList";

export function generateMetadata(): Metadata {
  const exams = getAllExams();
  const range = `${exams.at(-1)?.exam.examNumber}~${exams[0]?.exam.examNumber}회`;
  return {
    title: `한능검 기출문제 전체 회차 (${range})`,
    description: `한능검 기출문제 전체 회차 목록. ${range} 최신순, 정답 확인, 무료 풀기.`,
    alternates: { canonical: "/exam" },
  };
}

export default function ExamListPage() {
  const exams = getAllExams();
  const items: RoundListItem[] = exams.map(({exam, questions}) => ({
    id: exam.id,
    label: `제${exam.examNumber}회`,
    // Legacy exam date fields include placeholder dates. Use the verified round number.
    questionCount: questions.length,
    badge: exam.examType === "advanced" ? "심화" : "기본",
    href: `/exam/${exam.examNumber}/1`,
    quickLinks: questions.filter(question => question.questionNumber <= 10).map(question => ({
      number: question.questionNumber,
      href: `/exam/${exam.examNumber}/${question.questionNumber}`,
    })),
  }));

  return (
    <div>
      <BreadCrumb
        items={[
          { label: "학습하기", href: "/study" },
          { label: "회차별" },
        ]}
      />

      <ExamCover compact theme="history" tag="한능검 · 심화" title="회차별 기출문제" description={`${exams.length}개 회차 · ${items.reduce((sum,item)=>sum+item.questionCount,0).toLocaleString("ko-KR")}문항`}
        actions={[{label:"한능검 홈",href:"/한능검",icon:"grid"}]}/>

      <RoundList items={items} />

      <PdfPromo className="my-5" />

      {/* Intro (SEO / unique content) */}
      <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 card-shadow text-[13px] leading-[1.75] text-slate-600 space-y-2.5">
        <p>
          한국사능력검정시험(한능검)은 <strong>국사편찬위원회</strong>가 주관하는 공인 자격시험으로, 매년 약 6회(홀수·짝수월)
          전국 단위로 시행됩니다. 시험은 <strong>심화 과정(1·2·3급)</strong>과 <strong>기본 과정(4·5·6급)</strong>으로 나뉘며,
          심화는 50문항 80분·총 100점 만점에 80점 이상 1급, 70점 이상 2급, 60점 이상 3급으로 판정됩니다. 기본은 50문항 70분
          기준입니다.
        </p>
        <p>
          위에는 제{exams.at(-1)?.exam.examNumber}회부터 최신 제{exams[0]?.exam.examNumber}회까지 총 {exams.length}개 회차의 기출문제가 순서대로 정리되어 있습니다.
          각 회차를 선택하면 50문항을 1번부터 풀고 정답을 확인할 수 있습니다. 제공되는 관련 해설과 요약노트를 통해
          <strong>개념 연결형 학습</strong>이 가능합니다. 최근 회차부터 풀어보면서 출제 경향을
          파악한 뒤, 자주 틀리는 시대나 유형은{" "}
          <Link href="/study/custom" className="text-indigo-600 font-semibold hover:underline">맞춤형 학습</Link>으로 집중 보강하는
          흐름을 권장합니다.
        </p>
      </section>

    </div>
  );
}
