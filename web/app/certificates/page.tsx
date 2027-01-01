import { CertificateSection } from "@/components/HomeCategorySections";
import { contentOverview } from "@/lib/home-content";
import PoolDirectory from "@/components/PoolDirectory";
import {directoryFor} from "@/lib/pool-directory";

export const metadata = {
  title:"자격증 기출문제 · 시험별 학습 자료",
  description:"정보처리기사, 공인중개사, 산업안전기사 등 자격증 시험을 검색하고 과목별 기출문제와 학습 자료를 찾아보세요.",
  alternates:{canonical:"/certificates"},
};

export default function Certificates() {
  return <div className="exam-landing">
    <CertificateSection content={contentOverview()} standalone/>
    <PoolDirectory entries={directoryFor(false)}/>
  </div>;
}
