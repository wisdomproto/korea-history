import { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAllNoteIds } from "@/lib/notes";
import Link from "next/link";
import { getNoteLectures } from "@/lib/note-lectures";
import { breadcrumbJsonLd } from "@/lib/seo";
import { getNoteSeoBoost } from "@/lib/note-seo-boost";
import { getBlogPostByRelatedNoteId } from "@/lib/blog";

import NoteContent from "./NoteContent";
import NoteActions from "./NoteActions";
import AdSlot from "@/components/AdSlot";
import { CoupangProductRow } from "@/components/CoupangAd";
import { getCoupangProducts } from "@/lib/coupang-products";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import { NoteIntro, NoteOutro } from "@/components/NoteSEOContent";
import NoteLesson from "../lesson/NoteLesson";
import { getLesson } from "@/lib/note-lesson";
import { notePassages } from "@/lib/note-passages";
import { noteEvents } from "@/lib/atlas-navigation";
import { IMJIN_NOTE } from "@/lib/imjin";
import { getImjinData, getStudyNote } from "@/lib/imjin-data";
import ImjinLesson from "../imjin/ImjinLesson";

import KingLesson from "../kings/KingLesson";
import { KINGS_NOTE } from "@/lib/king-study";
import { getStudyPractice } from "@/lib/study-sources";

interface Props {
  params: Promise<{ noteId: string }>;
}

export async function generateStaticParams() {
  return getAllNoteIds().map((id) => ({ noteId: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { noteId } = await params;
  const note = getStudyNote(noteId);
  if (!note) return {};
  const count = note.relatedQuestionIds.length;

  const boost = getNoteSeoBoost(noteId);

  // SEO boost: surface golden keyword (e.g. 병자호란, 훈민정음) in title for high-volume notes
  const title = boost
    ? `${boost.primary} 정리 — ${note.title} 한능검 요약노트`
    : `${note.title} 요약정리 - 한능검 필수 암기`;

  const description = boost
    ? `${boost.primary}을(를) 포함한 ${note.title} 핵심 요약. ${boost.extra.slice(0, 3).join(' · ')} 정리. 관련 기출 ${count}문제 + 영상강의.`
    : `한능검 ${note.eraLabel} - ${note.title} 핵심 요약. 관련 기출 ${count}문제, 영상강의 포함.`;

  const path = `/notes/${noteId}`;
  const baseKeywords = [
    "한능검",
    "한국사능력검정시험",
    "한능검 요약노트",
    "한국사 요약",
    note.eraLabel,
    note.title,
    `${note.title} 요약`,
    `${note.title} 정리`,
    `한능검 ${note.eraLabel}`,
  ];
  const keywords = boost
    ? [boost.primary, ...boost.extra, ...baseKeywords]
    : baseKeywords;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "article",
      siteName: "기출노트 한능검",
    },
  };
}

export default async function NotePage({ params }: Props) {
  const { noteId } = await params;
  const note = getStudyNote(noteId);
  if (!note) notFound();
  const unit = noteId === IMJIN_NOTE ? getImjinData() : null;
  const isKings = noteId === KINGS_NOTE;
  const title = note.title.replace(/\uFE0F/g,"").trim();
  const shared = {
    passages:notePassages(note.content,noteEvents(noteId)),
    summary:{ html:note.content, title, showHeading:!!unit },
    more:<NoteActions key="note-more" questionIds={note.relatedQuestionIds} noteTitle={title} broad/>,
  };


  const lectures = getNoteLectures(noteId);

  const breadcrumbs = [
    { name: "홈", href: "/" },
    { name: "요약노트", href: "/notes" },
    { name: note.title, href: `/notes/${noteId}` },
  ];

  const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL || "https://gcnote.co.kr";
  const boost = getNoteSeoBoost(noteId);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: boost
      ? `${boost.primary} 정리 — ${note.title} 한능검 요약노트`
      : `${note.title} 요약정리 - 한능검 필수 암기`,
    description: boost
      ? `${boost.primary}을(를) 포함한 ${note.title} 핵심 요약. ${boost.extra.slice(0, 3).join(' · ')} 정리. 관련 기출 ${note.relatedQuestionIds.length}문제 + 영상강의.`
      : `한능검 ${note.eraLabel} - ${note.title} 핵심 요약. 관련 기출 ${note.relatedQuestionIds.length}문제, 영상강의 포함.`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/notes/${noteId}`,
    },
    about: [
      { "@type": "Thing", name: "한국사능력검정시험" },
      { "@type": "Thing", name: note.eraLabel },
      { "@type": "Thing", name: note.title },
      ...(boost ? [
        { "@type": "Thing", name: boost.primary },
        ...boost.extra.map(k => ({ "@type": "Thing", name: k })),
      ] : []),
    ],
    inLanguage: "ko",
    isAccessibleForFree: true,
    publisher: {
      "@type": "Organization",
      name: "기출노트 한능검",
      url: SITE_URL,
    },
    educationalLevel: "한국사능력검정시험",
    learningResourceType: "요약노트",
  };
  const videoJsonLd = lectures.length
    ? lectures.map((lec) => ({
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: `${note.title} 강의 - ${lec.title}`,
        description: `한능검 ${note.eraLabel} ${note.title} 영상 강의`,
        thumbnailUrl: `https://i.ytimg.com/vi/${lec.videoId}/hqdefault.jpg`,
        uploadDate: "2024-01-01",
        duration: `PT${Math.floor(lec.duration / 60)}M${lec.duration % 60}S`,
        embedUrl: `https://www.youtube.com/embed/${lec.videoId}`,
        contentUrl: `https://www.youtube.com/watch?v=${lec.videoId}`,
        inLanguage: "ko",
      }))
    : [];

  return (
    <div className="note-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {videoJsonLd.map((v, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(v) }}
        />
      ))}

      <div className="note-print-area">
        <Suspense fallback={<NoteContent html={note.content} title={note.title}/>}>
          {isKings ? <KingLesson questions={getStudyPractice(noteId)} {...shared}/> :
            <NoteLesson key={note.id} id={note.id}
              data={getLesson(note)} {...shared}
              imjin={unit && <ImjinLesson key="imjin" practice={unit.practice}/>}/>}
        </Suspense>
      </div>

      <CoupangProductRow products={getCoupangProducts("history")} className="mb-6" />

      <details className="mb-6 rounded-xl border border-stone-300/70 bg-white/45 px-4 text-sm print:hidden">
        <summary className="cursor-pointer py-4 font-bold text-emerald-900">
          학습 가이드와 출제 경향{lectures.length>0 && " · 관련 강의 "+lectures.length+"개"}
        </summary>
        {/* Cross-link to in-depth blog guide if available */}
        {(() => {
          const blogPost = getBlogPostByRelatedNoteId(noteId);
          if (!blogPost) return null;
          return (
            <Link
              href={`/blog/${blogPost.slug}`}
              className="block mb-5 rounded-2xl border border-amber-200 bg-amber-50/50 p-4 hover:bg-amber-50 hover:border-amber-300 transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">📖</div>
                <div className="flex-1">
                  <div className="text-[10px] font-mono font-bold text-amber-700 uppercase tracking-wider mb-1">
                    더 자세한 가이드 →
                  </div>
                  <div className="text-[14px] font-bold text-slate-900 leading-snug mb-1">
                    {blogPost.title}
                  </div>
                  <div className="text-[12px] text-slate-600">
                    {blogPost.readMinutes}분 읽기 · 배경 → 진행 → 결과 → 출제 패턴까지
                  </div>
                </div>
                <svg
                  className="h-4 w-4 text-amber-500 mt-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>
          );
        })()}

        {/* Server-rendered intro (SEO) — describes section context */}
        <NoteIntro sectionId={note.sectionId} noteTitle={note.title} />

        {/* Server-rendered outro (SEO) — study guide, exam frequency, sibling notes */}
        <NoteOutro
          sectionId={note.sectionId}
          noteTitle={note.title}
          relatedNotes={[]}
          relatedQuestionCount={note.relatedQuestionIds.length}
          broad
        />

        {/* Lecture videos */}
        {lectures.length > 0 && (
          <div className="mt-6">
            <h2 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
              <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
                <path d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="white"/>
              </svg>
              관련 강의
            </h2>
            <div className="space-y-3">
              {lectures.map((lec, i) => (
                <div key={i} className="rounded-2xl overflow-hidden border border-gray-200/80 bg-white">
                  <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                    <YouTubeEmbed
                      className="absolute inset-0 w-full h-full"
                      videoId={lec.videoId}
                      title={lec.title}
                      context={{
                        surface: "note",
                        note_id: noteId,
                        section_id: note.sectionId,
                        lecture_index: i,
                      }}
                    />
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700">{lec.title}</span>
                    <span className="text-xs text-slate-400">{Math.floor(lec.duration / 60)}분</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </details>

      {/* Ad: after lectures or after content */}
      <AdSlot size="rectangle" slot={process.env.NEXT_PUBLIC_AD_SLOT_NOTE} className="my-6" />

      {/* Ad: NoteActions 직후 — 노트 학습 + 관련 문제 둘러본 후 두번째 광고 */}
      <AdSlot size="rectangle" slot={process.env.NEXT_PUBLIC_AD_SLOT_NOTE_BOTTOM} className="my-6" />
    </div>
  );
}
