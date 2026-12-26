import ExamCover from "@/components/ExamCover";
import { getAllExamTypes } from "@/lib/exam-types";
import CertificateList from "./CertificateList";
import PoolDirectory from "@/components/PoolDirectory";
import {directoryFor} from "@/lib/pool-directory";

export const metadata = {
  title:"자격증 기출문제 · 시험별 학습 자료",
  description:"정보처리기사, 공인중개사, 산업안전기사 등 자격증 시험을 검색하고 과목별 기출문제와 학습 자료를 찾아보세요.",
  alternates:{canonical:"/certificates"},
};

export default function Certificates() {
  const exams = getAllExamTypes().filter(e=>e.category==="cert" && e.status==="live")
    .map(({label,shortLabel,routes})=>({label,shortLabel,href:routes.main}));
  return <div className="exam-landing">
    <ExamCover theme="cert" tag="시험별 학습" title="자격증 기출문제" description={`준비하는 시험을 검색해 보세요. ${exams.length}개 자격증을 한곳에 모았어요.`}/>
    <PoolDirectory entries={directoryFor(false)}/>
    <CertificateList exams={exams}/>
  </div>;
}
