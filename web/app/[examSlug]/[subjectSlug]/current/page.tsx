import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { premiumPage } from "@/components/PremiumPage";
import PdfPromo from "@/components/PdfPromo";
import ProgrammingCraftNotebook from "@/components/ProgrammingCraftNotebook";
import { securityAssociateCurrentStudy, securityAssociateDiagrams } from "@/lib/security-associate-current-study";
import { diatCurrentStudy, diatCurrentDiagrams } from "@/lib/diat-current-study";

const stem = "정보보안산업기사";
const base = `/${stem}/${stem}`;
const diatBase = "/DIAT/정보통신상식";
type Props = { params: Promise<{examSlug:string;subjectSlug:string}> };

export const dynamic = "force-dynamic";
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {examSlug,subjectSlug}=await params;
  if(decodeURIComponent(examSlug)==="DIAT"&&decodeURIComponent(subjectSlug)==="정보통신상식") return {title:"DIAT 정보통신AI상식 2027 요약노트",description:"DIAT 정보통신AI상식 개편 출제 영역별 기본 이론·도식과 자체 제작 빈칸 도전.",alternates:{canonical:`${diatBase}/current`}};
  if(decodeURIComponent(examSlug)!==stem||decodeURIComponent(subjectSlug)!==stem) return {title:"학습 자료 없음"};
  return {title:"정보보안산업기사 2027 출제기준 요약노트",description:"정보보안산업기사 현행 필기 4과목 기본 이론과 자체 제작 빈칸 도전.",alternates:{canonical:`${base}/current`}};
}

export default premiumPage(async ({params}:Props) => {
  const {examSlug,subjectSlug}=await params;
  if(decodeURIComponent(examSlug)==="DIAT"&&decodeURIComponent(subjectSlug)==="정보통신상식") {
    const subjectImages = {
      ict: { src: "/study-illustrations/computer-01.webp", alt: "컴퓨터와 정보 처리 장치" },
      ai: { src: "/study-illustrations/information-engineer-07.webp", alt: "컴퓨터 기술과 프로그램 실행" },
      digital: { src: "/study-illustrations/computer-05.webp", alt: "디지털 개인정보와 정보보호" },
    };
    return <><ProgrammingCraftNotebook study={diatCurrentStudy} unitDiagrams={diatCurrentDiagrams} storageKey="diat-current-drills" backHref={`${diatBase}/notes`} backLabel="정보통신상식 기출 기반 요약노트" subjectImages={subjectImages}/><PdfPromo className="mt-6"/></>;
  }
  if(decodeURIComponent(examSlug)!==stem||decodeURIComponent(subjectSlug)!==stem) notFound();
  const panels=[1,2,3,4];
  const subjectImages=Object.fromEntries(securityAssociateCurrentStudy.subjects.map((subject,index)=>[subject.id,{src:`/study-illustrations/security-engineer-${String(panels[index]).padStart(2,"0")}.webp`,alt:`${subject.title} 학습 삽화`}]));
  return <><ProgrammingCraftNotebook study={securityAssociateCurrentStudy} unitDiagrams={securityAssociateDiagrams} storageKey="security-associate-current-drills" backHref={`${base}/notes`} backLabel="정보보안산업기사 기출 기반 요약노트" subjectImages={subjectImages}/><PdfPromo className="mt-6"/></>;
});
