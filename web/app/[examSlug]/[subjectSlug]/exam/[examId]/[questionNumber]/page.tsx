import {archiveStem} from "@/lib/pool-stem";
import {poolFor} from "@/lib/pool-notes";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import { getExamTypeBySlug, getSubjectBySlug } from "@/lib/exam-types";
import { informationCraftExamUrl } from "@/lib/information-craft-exams";
import { securityAssociateQuestionUrl } from "@/lib/security-associate-exams";
import { getCbtExam, getCbtManifest } from "@/lib/cbt-data";
import {
  isHistorySubject,
  HISTORY_ROUTES,
  historyUnifiedMeta,
} from "@/lib/korean-history-redirect";
import { adaptCbtQuestion, adaptCbtExamMeta } from "@/lib/cbt-adapter";
import QuestionWithTracking from "@/components/QuestionWithTracking";
import QuestionNav from "@/components/QuestionNav";
import QuestionPageFrame from "@/components/QuestionPageFrame";
import CivilLearnPanel from "@/components/CivilLearnPanel";
import BreadCrumb from "@/components/BreadCrumb";
import {
  getRelatedTopicsForQuestion,
  getRelatedTopicsForQuestionFromIndex,
  getNoteForSubjectLabel,
} from "@/lib/civil-notes";
import { getAutoRelatedTopicsForQuestion, getAutoMeta } from "@/lib/civil-notes-auto";
import { unitFor, courseTopic, generalAdmin } from "@/lib/national-course";
import {commonCivilFor} from "@/lib/common-civil";
import { archivedRow } from "@/lib/national-archive";
import { civilQuestionMeta, civilQuizJsonLd } from "@/lib/civil-seo";
import { breadcrumbJsonLd } from "@/lib/seo";
import { certificateSectionFor, certificateSections } from "@/lib/cert-sections";

// 잠재 prerender 폭발 (수만개) 방지 — generateStaticParams 없이 첫 요청만 SSR + ISR 캐시.
// (force-dynamic은 의도와 반대로 캐시를 꺼 봇 크롤마다 함수 재실행 → 제거)
export const revalidate = 86400;

interface PageProps {
  searchParams:Promise<{fromPool?:string}>;
  params: Promise<{
    examSlug: string;
    subjectSlug: string;
    examId: string;
    questionNumber: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { examSlug, subjectSlug, examId, questionNumber } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) return { title: "문제 없음" };
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    return historyUnifiedMeta(exam.label);
  }
  const meta = civilQuestionMeta(exam, subject, examId, Number(questionNumber));
  // 수동 노트 과목만 색인. 자동 과목의 개별 문제는 near-duplicate 프로그래매틱
  // 페이지(수만 개)라 noindex,follow — Google도 이미 미색인 처리 중.
  if (!getNoteForSubjectLabel(subject.label)) {
    meta.robots = { index: false, follow: true };
  }
  return meta;
}

export default async function CbtQuestionPage({ params,searchParams }: PageProps) {
  const { examSlug, subjectSlug, examId, questionNumber } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) notFound();

  // 한국사 통합: 한능검 회차 목록으로 redirect (문제 매핑은 불가)
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    if ((await searchParams).fromPool!=="1") redirect(HISTORY_ROUTES.exam);
  }

  const ref =
    exam.subjects.required.find((r) => r.subjectId === subject.id) ??
    exam.subjects.selectable?.find((r) => r.subjectId === subject.id);
  const stem = archiveStem(exam.slug,subject.id,ref?.stem ?? subject.questionPool?.stem);
  if (!stem) notFound();

  const externalUrl = informationCraftExamUrl(stem, examId) ?? securityAssociateQuestionUrl(stem, examId, Number(questionNumber));
  if (externalUrl) redirect(externalUrl);

  const [manifest, examData] = await Promise.all([
    getCbtManifest(stem),
    getCbtExam(stem, examId),
  ]);
  if (!examData) notFound();

  const qNum = parseInt(questionNumber, 10);
  const cbtQ = examData.questions.find((q) => q.number === qNum);
  if (!cbtQ) notFound();

  const meta = manifest?.exams.find((e) => e.exam_id === examId);
  const adaptedExam = meta ? adaptCbtExamMeta(meta) : adaptCbtExamMeta({
    exam_id: examData.exam_id,
    label: examData.label,
    date: examData.date,
    question_count: examData.question_count,
  });
  const question = adaptCbtQuestion(cbtQ, adaptedExam.id);
  question.statsKey = `cbt:${stem}:${examId}:${cbtQ.number}`;
  question.choiceCount = cbtQ.choices.length;

  // 9급 단권화 단원 자동 매칭 — 사전 인덱스 우선, 없으면 동적 매칭 fallback
  let relatedNotes = cbtQ.originalText ? [] : getRelatedTopicsForQuestionFromIndex(
    subject.label,
    examId,
    qNum,
  );
  const unit = exam.slug === generalAdmin ? unitFor(examId, qNum) : undefined;
  const old = unit && archivedRow(examId,qNum);
  const manual = getNoteForSubjectLabel(subject.label);
  const linked = unit && manual ? (old ? old[2] : [unit]).map(id=>courseTopic(manual.slug,id)).filter(t=>t!==null) : [];
  if (linked.length && manual) {
    relatedNotes = linked.map(t=>({ id: manual.slug+"-"+t.topicId, title:t.title,
      eraLabel:subject.label,sectionId:t.topicId,
      href:exam.routes.main+"/"+subject.slug+"/notes?view=summary#topic-"+t.topicId }));
  }
  if (relatedNotes.length === 0) {
    relatedNotes = getRelatedTopicsForQuestion(
      subject.label,
      cbtQ.originalText || cbtQ.text || "",
      (cbtQ.choices || []).map((c) => c.text || "").join(" "),
      3,
    );
  }

  // 자동 가이드 매칭 (수동 노트 없을 때, 730 stem 자동 분류)
  if (relatedNotes.length === 0 && stem && (!cbtQ.originalText || cbtQ.sourceUrl)) {
    const autoMatched = await getAutoRelatedTopicsForQuestion(stem, examId, qNum);
    if (autoMatched.length > 0) {
      const autoMeta = await getAutoMeta(stem);
      relatedNotes = autoMatched.map((m) => ({
        id: `auto-${stem}-${m.topicId}`,
        title: m.title,
        eraLabel: `${subject.label}${m.freq > 0 ? ` · 출제 ${m.freq}회` : ""}${m.isFallback ? " · 빈출 추천" : ""}`,
        sectionId: m.topicId,
        // 자동 가이드 단원은 요약노트 화면에서 확인.
        href: `${exam.routes.main}/${subject.slug}/notes#topic-${m.topicId}`,
      }));
    }
  }
  if (stem && /^공인중개사-[12]차$/.test(stem) && poolFor(stem)) {
    const sectionId=certificateSectionFor({stem,dates:[[examId,examData.date]]},0,qNum);
    const section=certificateSections(stem).find(item=>item.id===sectionId);
    if(section) relatedNotes=[{id:`estate-${section.id}`,title:`${section.title} 요약노트`,eraLabel:section.title,sectionId:section.id,href:`${exam.routes.main}/${subject.slug}/notes?view=summary&paper=${encodeURIComponent(examId)}&no=${qNum}`}];
  }

  const total = examData.question_count;
  const numbers = examData.questions.map(q => q.number);
  const index = numbers.indexOf(qNum);
  const prev = numbers[index - 1];
  const next = numbers[index + 1];

  const baseUrl = `${exam.routes.main}/${subject.slug}/exam/${examId}`;
  const listHref = `${exam.routes.main}/${subject.slug}/exam`;
  const suffix = isHistorySubject(subject.id) ? "?fromPool=1" : "";
  const linkTo = (number:number) => `${baseUrl}/${number}${suffix}`;
  const resultHref = baseUrl + "/result";
  const nextAction = next!==undefined ? {href:linkTo(next),label:"다음 문제"} : {href:resultHref,label:"결과 보기"};

  return (
    <QuestionPageFrame list={listHref} finish={resultHref} prev={prev!==undefined?linkTo(prev):undefined} next={next!==undefined?linkTo(next):undefined}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              civilQuizJsonLd(exam, subject, meta?.label ?? examId, question),
            ),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              breadcrumbJsonLd([
                { name: "기출노트", href: "/" },
                { name: exam.label, href: exam.routes.main },
                { name: subject.label, href: `${exam.routes.main}/${subject.slug}/exam` },
                { name: meta?.label ?? examId, href: baseUrl },
                { name: `${qNum}번`, href: `${baseUrl}/${qNum}` },
              ]),
            ),
          }}
        />
        <BreadCrumb
          items={[
            { label: "기출노트", href: "/" },
            { label: exam.label, href: exam.routes.main },
            { label: subject.label, href: `${exam.routes.main}/${subject.slug}/exam` },
            { label: meta?.label ?? examId, href: baseUrl },
            { label: `${qNum}번` },
          ]}
        />

        <QuestionNav examNumber={adaptedExam.examNumber} currentQuestion={qNum} totalQuestions={total}
          title={`${exam.shortLabel === subject.label ? subject.label : `${exam.shortLabel} · ${subject.label}`} · ${examData.date || meta?.label || examId}`} listHref={listHref} resultHref={resultHref} baseHref={baseUrl} numbers={numbers} suffix={suffix} scope={`cbt:${stem}:${examId}`}
          detail={old && old[1]!==qNum ? `원문 ${old[1]}번` : undefined} />

        {(exam.slug!==generalAdmin || commonCivilFor(stem)) && poolFor(stem) && <Link prefetch={false}
          href={exam.routes.main+"/"+subject.slug+"/notes?view="+(isHistorySubject(subject.id)?"archive&mode=summary":"summary")+"&paper="+encodeURIComponent(examId)+"&no="+qNum}
          className="mb-4 inline-block rounded-xl bg-violet-50 p-3 text-sm font-bold text-violet-800">
          이 문항의 개념 찾기 · 빈칸 도전 →
        </Link>}
        {old && old[3].startsWith("공통 지문 누락") && <p>원본 데이터에 공통 지문이 빠져 있습니다.</p>}
        {linked.length>0 && <div className="mb-4 flex flex-wrap gap-2">{relatedNotes.map(n=><Link key={n.id} prefetch={false} className="rounded-xl bg-violet-50 p-3 text-sm font-bold text-violet-800" href={n.href}>
          관련 요약노트 · {n.title} →
        </Link>)}</div>}
        {(() => {
          if (manual && relatedNotes.length && !relatedNotes[0].id.startsWith("auto-")) {
            return (
              <CivilLearnPanel key={question.statsKey} nextAction={nextAction}
                question={question}
                exam={adaptedExam}
                relatedNotes={relatedNotes}
                noteSlug={manual.slug}
                course={linked.length > 0}
                notesIndexHref={`${exam.routes.main}/${subject.slug}/notes`}
              />
            );
          }
          // fallback: 기존 링크형 (auto guide / 매칭 없음)
          return (
            <QuestionWithTracking key={question.statsKey} nextAction={nextAction}
              question={question}
              exam={adaptedExam}
              relatedNotes={relatedNotes.length > 0 ? relatedNotes : undefined}
            />
          );
        })()}

    </QuestionPageFrame>
  );
}
