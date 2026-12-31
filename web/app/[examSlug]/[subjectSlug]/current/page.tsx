import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { premiumPage } from "@/components/PremiumPage";
import PdfPromo from "@/components/PdfPromo";
import ProgrammingCraftNotebook from "@/components/ProgrammingCraftNotebook";
import { securityAssociateCurrentStudy, securityAssociateDiagrams } from "@/lib/security-associate-current-study";

const stem = "정보보안산업기사";
const base = `/${stem}/${stem}`;
type Props = { params: Promise<{examSlug:string;subjectSlug:string}> };

export const dynamic = "force-dynamic";
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {examSlug,subjectSlug}=await params;
  if(decodeURIComponent(examSlug)!==stem||decodeURIComponent(subjectSlug)!==stem) return {title:"학습 자료 없음"};
  return {title:"정보보안산업기사 2027 출제기준 요약노트",description:"정보보안산업기사 현행 필기 4과목 기본 이론과 자체 제작 빈칸 도전.",alternates:{canonical:`${base}/current`}};
}

export default premiumPage(async ({params}:Props) => {
  const {examSlug,subjectSlug}=await params;
  if(decodeURIComponent(examSlug)!==stem||decodeURIComponent(subjectSlug)!==stem) notFound();
  const panels=[1,2,3,4];
  const subjectImages=Object.fromEntries(securityAssociateCurrentStudy.subjects.map((subject,index)=>[subject.id,{src:`/study-illustrations/security-engineer-${String(panels[index]).padStart(2,"0")}.webp`,alt:`${subject.title} 학습 삽화`}]));
  return <><ProgrammingCraftNotebook study={securityAssociateCurrentStudy} unitDiagrams={securityAssociateDiagrams} storageKey="security-associate-current-drills" backHref={`${base}/notes`} backLabel="정보보안산업기사 기출 기반 요약노트" subjectImages={subjectImages}/><PdfPromo className="mt-6"/></>;
});
