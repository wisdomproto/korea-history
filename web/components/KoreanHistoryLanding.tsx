import PdfPromo from "@/components/PdfPromo";
import Link from "next/link";
import { getAllExams, getAllKeywords } from "@/lib/data";
import { getNotesGroupedBySection } from "@/lib/notes";
import StudyUpdate from "./StudyUpdate";
import AdSlot from "./AdSlot";
import ExamCover from "./ExamCover";
import { HomeIcon } from "./HomeIcons";
import RecentHistory from "./RecentHistory";

const shortcuts = [
  ["play","사료 이미지 맞히기","사진을 보고 유물·유적 맞히기","/study/image-quiz"],
  ["quiz","맞춤형 학습","시대와 유형 선택","/study/custom"],
  ["pencil","빈칸 도전","삼국시대 왕 업적","/notes/s1-04?view=board"],
  ["book","오답노트","틀린 문제 다시 풀기","/wrong-answers"],
  ["grid","내 기록","학습 성과 확인","/my-record"],
] as const;

export default function KoreanHistoryLanding() {
  const exams = getAllExams();
  const groups = Object.values(getNotesGroupedBySection()).filter(group=>group.length);
  const questionCount = exams.reduce((n,e)=>n+e.questions.length,0);
  return <div className="exam-landing">
    <StudyUpdate/>
    <ExamCover theme="history" title="한능검" tag="한국사능력검정시험 · 심화"
      description="기출문제를 풀고, 헷갈린 사건은 지도와 사료로 다시 만나요."
      actions={[
        {label:"회차별 기출",href:"/exam",icon:"quiz"},
        {label:"요약노트",href:"/notes",icon:"note"},
        {label:"역사 지도",href:"/notes/atlas",icon:"map"},
      ]}/>
    <div className="exam-shelf">
      {shortcuts.map(([icon,title,detail,href])=><Link key={href} href={href} className="exam-sheet">
        <span className="exam-sticker"><HomeIcon name={icon}/></span>
        <span><strong>{title}</strong><small>{detail}</small></span>
      </Link>)}
    </div>
    <PdfPromo className="mt-6" />
    <RecentHistory/>
    <section>
      <h2>시대별 요약노트</h2>
      <div className="exam-shelf">
        {groups.map((notes,i)=><Link className="exam-sheet" key={notes[0].id} href={`/notes/${notes[0].id}?view=summary`}>
          <span className="exam-sticker font-bold">{String(i+1).padStart(2,"0")}</span>
          <span><strong>{notes[0].eraLabel}</strong><small>{notes.length}단원 · 첫 단원부터 →</small></span>
        </Link>)}
        <Link className="exam-sheet" href="/notes"><span className="exam-sticker"><HomeIcon name="grid"/></span><strong>전체 목차 →</strong></Link>
      </div>
    </section>
    <section className="grid gap-4 sm:grid-cols-2">
      <Link className="exam-sheet" href="/comics/hansando"><span className="exam-sticker"><HomeIcon name="note"/></span><span><strong>한산도 대첩 학습 만화</strong><small>만화와 지도로 전투의 흐름을 따라가요.</small></span></Link>
      <Link className="exam-sheet" href="/notes/s3-08?view=map&event=imjin"><span className="exam-sticker"><HomeIcon name="map"/></span><span><strong>임진왜란 전황 지도</strong><small>부산진부터 노량까지 7년의 전쟁을 살펴봐요.</small></span></Link>
    </section>
    <div className="my-8"><AdSlot size="rectangle" slot={process.env.NEXT_PUBLIC_AD_SLOT_LANDING}/></div>
    <section className="rounded-2xl p-6 text-[var(--gc-ink2)] leading-7">
      <h2>한능검 심화 공부법</h2>
      <p className="mt-4">한국사능력검정시험 심화 기출문제 {exams.length}회분, 총 {questionCount.toLocaleString("ko-KR")}문항을 무료로 풀 수 있어요. 먼저 최근 회차를 풀고 정답과 해설을 확인하세요. 심화 등급 기준은 1급 80점, 2급 70점, 3급 60점 이상입니다.</p>
      <p className="mt-3">시대가 헷갈린다면 <Link href="/notes" className="font-bold underline">시대별 요약노트</Link>에서 사건 순서를 짚어 보세요. 특정 인물이나 제도를 자꾸 틀린다면 <Link href="/study/keyword" className="font-bold underline">키워드별 기출</Link>에서 {getAllKeywords().length.toLocaleString("ko-KR")}개 키워드 중 하나를 골라 집중 연습할 수 있어요.</p>
    </section>
  </div>;
}
