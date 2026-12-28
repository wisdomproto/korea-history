import { premiumPage } from "@/components/PremiumPage";
import type { Metadata } from "next";
import CivilNotesSection from "@/components/CivilNotesSection";
import styles from "../home.module.css";

const title = "공무원 요약노트 | 국가직 9급 일반행정과 직렬별 과목 정리";
const description = "국어, 영어, 행정법총론, 행정학개론은 물론 직렬별 전공 요약노트를 과목과 단원별로 찾아보세요.";
export const metadata: Metadata = {
  title, description,
  alternates: {canonical: "/civil-notes"},
  openGraph: {title, description, url: "/civil-notes", siteName: "기출노트"},
};

function CivilNotesIndex() {
  return <div className={styles.hub}><CivilNotesSection directory /></div>;
}

export const dynamic = "force-dynamic";
export default premiumPage(CivilNotesIndex, "요약노트", CivilNotesIndex);
