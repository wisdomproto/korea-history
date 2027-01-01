import { Metadata } from "next";
import { getAllKeywords } from "@/lib/data";
import {RecordHeader} from "@/components/StudyRecordUI";
import BreadCrumb from "@/components/BreadCrumb";
import KeywordList from "./KeywordList";

export const metadata: Metadata = {
  title: "한능검 키워드별 기출문제 - 3,800개 핵심 키워드",
  description:
    "한능검 핵심 키워드를 선택해 관련 기출문제를 모아 풀어보세요. 3,800개+ 키워드별 문제 풀기.",
  alternates: { canonical: "/study/keyword" },
};

export default function KeywordStudyPage() {
  const keywords = getAllKeywords();

  const keywordsData = keywords.map((k) => ({
    keyword: k.keyword,
    era: k.era,
    count: k.questionIds.length,
    questionIds: k.questionIds,
  }));

  return (
    <div>
      <BreadCrumb
        items={[
          { label: "학습하기", href: "/study" },
          { label: "키워드별 풀기" },
        ]}
      />

      <div className="mb-5"><RecordHeader title="키워드별 풀기" eyebrow="한능검" subtitle={`관련 기출을 골라 풀어보세요 · ${keywords.length.toLocaleString()}개 키워드`} action={{label:"전체 회차",href:"/exam"}}/></div>

      <KeywordList keywords={keywordsData} />
    </div>
  );
}
