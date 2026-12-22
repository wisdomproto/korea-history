import Link from "next/link";
import { nationalSeries } from "@/lib/national-exams";

export default function NationalPractice() {
  return (
    <section id="national-practice" className="practice-panel scroll-mt-36 mt-8 rounded-2xl border border-[#dbd5c8] bg-[#fffdf7] p-5 sm:p-7">
      <h2 className="font-serif-kr text-xl font-black sm:text-2xl">국가직 9급 일반행정 기출문제</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">과목당 20문항 · 인사혁신처 최종정답 기준 · 기출노트 선지별 해설</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {nationalSeries.map(({label, slug, rounds}) => (
          <div key={slug} className="flex items-center gap-2 border-t border-stone-200 pt-3">
            <Link className="mr-auto font-bold hover:underline" href={`/9급-국가직-일반행정/${slug}/exam`}>{label}</Link>
            {rounds.map(({exam_id, date}, index) => (
              <Link key={exam_id} href={`/9급-국가직-일반행정/${slug}/exam/${exam_id}/1`}
                aria-label={`${date.slice(0,4)}년 ${label} 풀기`}
                className={`rounded-lg px-3 py-2.5 text-sm font-bold hover:underline ${index ? "bg-[#f2ede2] text-stone-800" : "bg-[#19564b] text-white"}`}>
                {date.slice(0,4)}년
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
