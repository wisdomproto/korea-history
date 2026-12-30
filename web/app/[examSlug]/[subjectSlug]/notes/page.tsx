import { premiumPage } from "@/components/PremiumPage";
import PdfPromo from "@/components/PdfPromo";
import {archiveStem} from "@/lib/pool-stem";
import {commonCivilFor,commonCivilSubjects} from "@/lib/common-civil";
import {commonCivilTheory} from "@/lib/common-civil-theory";
import Link from "next/link";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getExamTypeBySlug, getSubjectBySlug, getSubjectById } from "@/lib/exam-types";
import {
  isHistorySubject,
  HISTORY_ROUTES,
  historyUnifiedMeta,
} from "@/lib/korean-history-redirect";
import { getNotesIndex, getNotesGroupedBySection } from "@/lib/notes";
import NotesHome from "@/app/notes/NotesHome";
import {
  getNoteForSubjectLabel,
  getNoteTopicsIndex,
  getCivilTopic,
} from "@/lib/civil-notes";
import {
  getAutoMeta,
  getAutoTopics,
  getAutoQuestionsForTopic,
} from "@/lib/civil-notes-auto";
import CivilNotesHome from "./CivilNotesHome";
import CivilNoteCombined from "./CivilNoteCombined";
import NationalNotebook from "@/components/NationalNotebook";
import PoolNotebook from "@/components/PoolNotebook";
import {poolFor} from "@/lib/pool-notes";
import {examNotebook} from "@/lib/exam-notebook";
import { generalAdmin } from "@/lib/national-course";
import { civilNotesMeta } from "@/lib/civil-seo";
import { Suspense } from "react";
import CivilHistoryNotebook from "@/components/CivilHistoryNotebook";
import { getStudyNotesIndex, getStudyNote, getImjinData } from "@/lib/imjin-data";
import { getLesson } from "@/lib/note-lesson";
import { noteEvents } from "@/lib/atlas-navigation";
import { notePassages } from "@/lib/note-passages";
import { getStudyPractice } from "@/lib/study-sources";
import { IMJIN_NOTE } from "@/lib/imjin";
import { KINGS_NOTE } from "@/lib/king-study";
import NoteLesson from "@/app/notes/lesson/NoteLesson";
import KingLesson from "@/app/notes/kings/KingLesson";
import ImjinLesson from "@/app/notes/imjin/ImjinLesson";
import NoteActions from "@/app/notes/[noteId]/NoteActions";


interface PageProps {
  params: Promise<{ examSlug: string; subjectSlug: string }>;
  searchParams: Promise<{view?:string;note?:string}>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { examSlug, subjectSlug } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) return { title: "요약노트" };

  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    return historyUnifiedMeta(exam.label);
  }

  // 색인 가능 = 수동 단권화 노트(23과목) 또는 한능검만. 자동 가이드(656 stem)는
  // 키워드 스텁뿐이라 noindex (civilNotesMeta가 hasContent=false면 noindex,follow).
  const civilNote = getNoteForSubjectLabel(subject.label);
  const ref = [...exam.subjects.required,...exam.subjects.selectable??[]].find(r=>r.subjectId===subject.id);
  const hasContent = subject.id === "korean-history" || Boolean(civilNote || (ref && poolFor(ref.stem??subject.questionPool?.stem)));

  return civilNotesMeta(exam, subject, hasContent);
}

async function PerSubjectNotes({ params, searchParams }: PageProps) {
  const { examSlug, subjectSlug } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) notFound();

  // 공무원 화면에서 같은 한국사 학습 자료를 제공한다.
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    const archiveRef=[...exam.subjects.required,...exam.subjects.selectable??[]].find(r=>r.subjectId===subject.id);
    const ownArchive=!!poolFor(archiveStem(exam.slug,subject.id,archiveRef?.stem));
    const sharedHistory=exam.category==="civil"?commonCivilSubjects().find(group=>group.title==="한국사"):undefined;
    const archiveAvailable=ownArchive||!!sharedHistory;
    const requested=await searchParams;
    if(sharedHistory&&!ownArchive&&requested.view==="archive"){
      const query=new URLSearchParams(Object.entries(requested).filter((entry):entry is [string,string]=>typeof entry[1]==="string"));
      redirect(sharedHistory.sources[0].base+"/notes?"+query.toString());
    }
    if(!archiveAvailable||requested.view!=="archive") {
      if(exam.category!=="civil")redirect(HISTORY_ROUTES.notes);
      const notes=getStudyNotesIndex();
      const note=getStudyNote(requested.note??notes[0]?.id)??getStudyNote(notes[0]?.id);
      if(!note)notFound();
      const title=note.title.replace(/\uFE0F/g,"").trim();
      const unit=note.id===IMJIN_NOTE?getImjinData():null;
      const shared={passages:notePassages(note.content,noteEvents(note.id)),summary:{html:note.content,title,showHeading:!!unit},more:<NoteActions questionIds={note.relatedQuestionIds} noteTitle={title} broad/>};
      const subjects=[...exam.subjects.required,...exam.subjects.selectable??[]].flatMap(r=>{const item=getSubjectById(r.subjectId);return item?[{label:item.label,href:exam.routes.main+"/"+item.slug+"/notes"}]:[]});
      return <Suspense fallback={<p>한국사 요약노트를 불러오는 중…</p>}><CivilHistoryNotebook exam={exam.shortLabel} examHome={exam.routes.main} base={exam.routes.main+"/"+subject.slug} subjects={subjects} notes={notes} active={note.id} archiveAvailable={archiveAvailable}>
        <div className="note-page note-print-area">{note.id===KINGS_NOTE?<KingLesson key={note.id} questions={getStudyPractice(note.id)} {...shared}/>:<NoteLesson key={note.id} id={note.id} data={getLesson(note)} {...shared} imjin={unit&&<ImjinLesson practice={unit.practice}/>}/>}</div>
      </CivilHistoryNotebook></Suspense>;
    }
  }

  // 한능검 한국사만 노트 LIVE — legacy NotesHome 재사용
  if (exam.id === "korean-history" && subject.id === "korean-history" && subject.notePool) {
    const notes = getNotesIndex();
    const grouped = getNotesGroupedBySection();
    return <NotesHome notes={notes} grouped={grouped} />;
  }

  // 9급/자격증 본문 단권화 매칭 — 모든 단원 통합 accordion (한능검 NoteContent 패턴)
  const civilNoteMeta = getNoteForSubjectLabel(subject.label);
  const ref = [...exam.subjects.required,...exam.subjects.selectable??[]].find(r=>r.subjectId===subject.id);
  const stem = archiveStem(exam.slug,subject.id,ref?.stem ?? subject.questionPool?.stem);
  const pool = ref && poolFor(stem);
  // Archived fire-service language subjects have distinct legacy slugs.
  if (!ref && exam.category==="civil" && (subject.id==="korean-language"||subject.id==="english")) {
    const suffix=subject.id==="korean-language"?/-국어구$/:/-영어구$/;
    const legacy=[...exam.subjects.required,...exam.subjects.selectable??[]].find(item=>suffix.test(item.stem??""));
    const archivedSubject=legacy&&getSubjectById(legacy.subjectId);
    if(archivedSubject){
      const params=await searchParams;
      const query=new URLSearchParams(Object.entries(params).filter((entry):entry is [string,string]=>typeof entry[1]==="string")).toString();
      redirect(encodeURI(exam.routes.main+"/"+archivedSubject.slug+"/notes")+(query?"?"+query:""));
    }
  }
  const common=exam.category==="civil"&&ref?commonCivilFor(stem):undefined;
  if (!common && civilNoteMeta && (exam.slug===generalAdmin || /^9급-국가직-공무원-(국어|영어|행정법총론|행정학개론)$/.test(stem??""))) {
      const course = examNotebook(subject.slug, civilNoteMeta.slug);
      const subjects=[...exam.subjects.required,...exam.subjects.selectable??[]].flatMap(r=>{const item=getSubjectById(r.subjectId);return item?[{label:item.label,href:exam.routes.main+"/"+item.slug+"/notes"}]:[]});
      if (course) return <NationalNotebook key={course.slug} course={course} base={exam.routes.main} examLabel={exam.shortLabel} subjects={subjects}/>;
  }
  if (pool && stem && (common || !civilNoteMeta || (await searchParams).view!=="reference")) {
    const language=exam.category==="civil"?/국어(?:구)?$/.test(stem)?"korean":/영어(?:구)?$/.test(stem)?"english":null:null;
    const languageTheory=!common&&language?examNotebook(language==="korean"?"국어":"영어",language):null;
    const theoryUnits=language==="english"
      ? {u1:["vocabulary","reinforce"],u2:["grammar"],u3:["reading-main","reading-tone"],u4:["reading-flow"],u5:["reading-detail","translation"],u6:["practical"]}
      : {u1:["reading-modern","logic"],u2:["vocabulary"],u3:["grammar"],u4:["spelling"],u5:["literature-modern","literature-classic","rhetoric"],u6:["discourse","history-language"]};
    const sharedTheory=common?commonCivilTheory(common):undefined;
    const theory=sharedTheory?.theory??(languageTheory?Object.fromEntries(Object.entries(theoryUnits).map(([id,topics])=>[id,languageTheory.units.filter(unit=>topics.includes(unit.topicId)).map(unit=>({title:unit.title,html:unit.textbook.html,comparisonHtml:unit.textbook.comparisonHtml}))])):undefined);
    return <PoolNotebook key={common?.id??stem} stem={common?.stem??stem} id={common?.id??pool.id} title={common?.title??subject.label} exam={exam.shortLabel} history={isHistorySubject(subject.id)}
      base={exam.routes.main+"/"+subject.slug} reference={!!civilNoteMeta} category={exam.category === "civil" ? "civil" : "cert"} examHome={exam.routes.main}
      subjects={[...exam.subjects.required,...exam.subjects.selectable??[]].flatMap(r=>{const item=getSubjectById(r.subjectId);return item?[{label:item.label,href:exam.routes.main+"/"+item.slug+"/notes"}]:[]})}
      theory={theory} legacyTopics={sharedTheory?.legacyTopics} cdn={process.env.R2_PUBLIC_URL||"https://pub-777d764118c647a2a715fb0b17072419.r2.dev"} />;
  }
  if (civilNoteMeta) {
    const topicsIndex = getNoteTopicsIndex(civilNoteMeta.slug);
    // 각 단원 본문 HTML 로드 (sync, fs.readFileSync — 단원 13개 내외라 비용 무시 가능)
    const topicsFull = topicsIndex
      .map((t) => getCivilTopic(civilNoteMeta.slug, t.topicId))
      .filter((t): t is NonNullable<typeof t> => t != null);
    const noteStyle = topicsFull[0]?.style ?? "";
    return (
      <CivilNoteCombined
        theme={exam.category === "civil" ? "civil" : "cert"}
        examLabel={exam.shortLabel}
        examMain={exam.routes.main}
        subjectLabel={subject.label}
        subjectSlug={subject.slug}
        noteSlug={civilNoteMeta.slug}
        noteStyle={noteStyle}
        poolAvailable={!!pool}
        topics={topicsFull.map((t) => ({
          topicId: t.topicId,
          ord: t.ord,
          title: t.title,
          keywords: t.keywords,
          freq: t.freq,
          chars: t.chars,
          html: t.html,
        }))}
        meta={{
          totalTopics: topicsIndex.length,
          chars: civilNoteMeta.chars,
          subtitle: civilNoteMeta.subtitle,
        }}
      />
    );
  }

  // 자동 가이드 (730 stem 자동 분류)
  const autoMeta = stem ? await getAutoMeta(stem) : null;
  if (autoMeta && stem) {
    const autoTopics = await getAutoTopics(stem);
    const topicsWithQuestions = await Promise.all(
      autoTopics.map(async (t) => ({
        topicId: t.topicId,
        ord: t.ord,
        title: t.title,
        keywords: t.keywords,
        freq: t.freq,
        chars: 0,
        questionCount: (await getAutoQuestionsForTopic(stem, t.topicId, 100)).length,
      })),
    );
    return (
      <CivilNotesHome
        theme={exam.category === "civil" ? "civil" : "cert"}
        examLabel={exam.shortLabel}
        examMain={exam.routes.main}
        subjectLabel={subject.label}
        subjectSlug={subject.slug}
        noteSlug={null}
        topics={topicsWithQuestions}
        mode="auto"
        stem={stem}
        meta={{
          totalTopics: autoTopics.length,
          totalQ: autoMeta.totalQ,
          subtitle: `자동 분류 · ${autoMeta.totalQ}문제 인덱스`,
        }}
      />
    );
  }

  // 매칭 안 됨 — 기존 placeholder
  return (
    <main className="bg-[var(--gc-bg)] min-h-screen">
      <div className="mx-auto max-w-3xl px-5 py-16 text-center">
        <h1 className="font-serif-kr text-3xl md:text-4xl font-black mb-4 text-[var(--gc-ink)]">
          {subject.label} 요약노트
        </h1>
        <p className="text-[var(--gc-ink2)] mb-2">
          이 과목의 요약노트는 <strong>준비중</strong>입니다.
        </p>
        <p className="text-sm text-[var(--gc-ink2)] mb-8">
          기출문제 + 오답노트 학습은 지금 가능합니다. 노트는 단계적으로 추가됩니다.
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          <Link
            href={`${exam.routes.main}/${subject.slug}/exam`}
            className="rounded-full bg-[var(--gc-ink)] text-white px-5 py-2 text-sm font-bold hover:bg-[var(--gc-amber)]"
          >
            {subject.label} 기출 풀기
          </Link>
          <Link
            href={exam.routes.main}
            className="rounded-full border border-[var(--gc-hairline)] bg-white px-5 py-2 text-sm font-bold text-[var(--gc-ink)]"
          >
            {exam.shortLabel} 메인
          </Link>
        </div>
      </div>
    </main>
  );
}

export const dynamic = "force-dynamic";
export default premiumPage(async (props: PageProps) => (
  <>
    {await PerSubjectNotes(props)}
    <PdfPromo className="mt-6" />
  </>
));
