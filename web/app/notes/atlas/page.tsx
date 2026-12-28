import { premiumPage } from "@/components/PremiumPage";
import { COAST_URL } from "@/lib/atlas-coast";
import type { Metadata } from "next";
import { getAtlasUnits } from "@/lib/atlas-units";
import HistoryAtlas from "./HistoryAtlas";

export const metadata: Metadata = { title: "한국사 연대표와 역사 지도", description: "한국사 주요 사건을 시대별 연대표와 지도로 탐색하고 연관 요약노트와 한능검 기출문제를 학습하세요." };

interface Query {
  event?: string;
  returnExam?: string;
  returnQuestion?: string;
  fromStudy?: string;
}

async function AtlasPage({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  let returnTo: string | undefined;
  if (/^\d{1,3}$/.test(params.returnExam ?? "") && /^\d{1,2}$/.test(params.returnQuestion ?? "")) {
    returnTo = params.fromStudy === "1" ? "/study/session?resume=1"
      : `/exam/${params.returnExam}/${params.returnQuestion}?atlas=${encodeURIComponent(params.event ?? "")}`;
  }
  return <>
    <link rel="preload" href={COAST_URL} as="fetch" crossOrigin="anonymous" />
    <HistoryAtlas units={getAtlasUnits()} returnTo={returnTo} />
  </>;
}

export const dynamic = "force-dynamic";
export default premiumPage(AtlasPage);
