import { MetadataRoute } from "next";
import { getAllExams, getAllQuestionParams } from "@/lib/data";
import { getAllNoteIds } from "@/lib/notes";
import { getAllExamTypes, getCategories, getSubjectById } from "@/lib/exam-types";
import { getAllCivilNoteSlugs, getAllTopicParams, getNoteForSubjectLabel } from "@/lib/civil-notes";
import { getAllBlogSlugs, getAllBlogPosts } from "@/lib/blog";

export const dynamic = "force-static";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://gcnote.co.kr";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date().toISOString();

  const staticPages: MetadataRoute.Sitemap = [
    {url: `${BASE_URL}/certificates`, changeFrequency:"weekly", priority:0.8},
    {url: `${BASE_URL}/9급-공무원`, changeFrequency:"weekly", priority:0.8},
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/study`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/study/custom`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/study/keyword`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/exam`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/notes`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/board`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.1,
    },
  ];

  const questionParams = getAllQuestionParams();
  const questionPages: MetadataRoute.Sitemap = questionParams.map((p) => ({
    url: `${BASE_URL}/exam/${p.examNumber}/${p.questionNumber}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const noteIds = getAllNoteIds();
  const notePages: MetadataRoute.Sitemap = noteIds.map((id) => ({
    url: `${BASE_URL}/notes/${id}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // Multi-exam hub pages — main landing per exam type.
  // 색인 가능한 것만 sitemap에 포함: 한능검 + 컨테이너(직렬 부모) + 수동 본문 과목(국어·영어
  // 공통과목 포함) 보유 시험. 순수 auto 자격증 leaf 랜딩은 [examSlug]/page.tsx에서 noindex 처리
  // 됐으므로 sitemap에서도 제외 — [examSlug]/page.tsx의 indexable 판정과 동일. noindex URL을
  // sitemap에 넣으면 GSC "제출됨 but noindex" 경고 + AdSense에 thin 양산 표면 크롤을 유도(저가치 반려).
  const allExamTypes = getAllExamTypes();
  const isExamTypeIndexable = (e: (typeof allExamTypes)[number]): boolean => {
    if (e.id === "korean-history" || e.id === "driver-license" || e.isContainer) return true;
    const refs = [...e.subjects.required, ...(e.subjects.selectable ?? [])];
    return refs.some((r) => {
      const subj = getSubjectById(r.subjectId);
      return Boolean(subj && getNoteForSubjectLabel(subj.label));
    });
  };
  const examTypePages: MetadataRoute.Sitemap = allExamTypes
    .filter(isExamTypeIndexable)
    .map((e) => ({
      url: `${BASE_URL}${e.routes.main}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      // 컨테이너(부모): 직렬 카드만 노출 — priority 약간 낮게
      priority: e.featured ? 0.9 : e.isContainer ? 0.5 : 0.6,
    }));

  // 과목별 기출 회차 목록 — 기존 과목 랜딩 URL의 리디렉션 대상만 색인.
  const subjectPages: MetadataRoute.Sitemap = [];
  for (const e of allExamTypes) {
    if (e.isContainer || e.id === "driver-license") continue; // 컨테이너 부모는 자식 직렬에서 처리
    const refs = [...e.subjects.required, ...(e.subjects.selectable ?? [])];
    for (const r of refs) {
      if (r.status !== "live") continue;
      const subj = getSubjectById(r.subjectId);
      if (!subj || subj.id === "korean-history" || !(r.stem ?? subj.questionPool?.stem)) continue;
      // 한국사는 한능검으로 redirect(별도 sitemap 항목), 자동 과목은 noindex → 제외
      if (!getNoteForSubjectLabel(subj.label)) continue;
      subjectPages.push({
        url: `${BASE_URL}${e.routes.main}/${encodeURIComponent(subj.slug)}/exam`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: e.featured ? 0.7 : 0.5,
      });
    }
  }

  // 9급 공무원 자동 단권화 — index + 13 detail
  const civilNoteSlugs = getAllCivilNoteSlugs();
  const civilNotePages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/civil-notes`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...civilNoteSlugs.map((slug) => ({
      url: `${BASE_URL}/civil-notes/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
  ];

  // 단원별 페이지 (long-tail SEO, ~169개)
  const civilTopicPages: MetadataRoute.Sitemap = getAllTopicParams().map(({ slug, topicId }) => ({
    url: `${BASE_URL}/civil-notes/${slug}/${topicId}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  // Blog — long-form SEO articles. getAllBlogPosts() already filters
  // scheduled (future-dated) posts in production via blog.ts isLive check.
  const blogPosts = getAllBlogPosts();
  const blogPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...blogPosts.map((p) => ({
      url: `${BASE_URL}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];

  return [
    ...staticPages,
    ...questionPages,
    ...notePages,
    ...examTypePages,
    ...subjectPages,
    ...civilNotePages,
    ...civilTopicPages,
    ...blogPages,
  ];
}
