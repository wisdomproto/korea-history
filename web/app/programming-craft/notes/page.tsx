import type { Metadata } from "next";
import ProgrammingCraftNotebook from "@/components/ProgrammingCraftNotebook";
import { premiumPage } from "@/components/PremiumPage";
import PdfPromo from "@/components/PdfPromo";

export const metadata:Metadata={
 title:"프로그래밍기능사 요약노트 · 빈칸 도전",
 description:"구 정보처리기능사가 개편된 프로그래밍기능사 출제기준에 맞춘 학습 요약과 자체 제작 빈칸 연습.",
 alternates:{canonical:"/programming-craft/notes"}
};

export const dynamic = "force-dynamic";
export default premiumPage(() => <><ProgrammingCraftNotebook/><PdfPromo className="mt-6" /></>);
