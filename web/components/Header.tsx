"use client";

import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { usePathname } from "next/navigation";
import { IMJIN_PATH } from "@/lib/imjin-links";
import StudyLink from "./StudyLink";
import { useState, useEffect } from "react";
import ExamSelector from "@/components/ExamSelector";
import PWAInstallButton from "@/components/PWAInstallButton";
import { useAccount } from "./AuthProvider";
import AccountLink from "@/components/AccountLink";
import { getExamSlugFromPath, getSubjectSlugFromPath } from "@/lib/exam-context";
import type { MenuExam as ExamType, MenuSubject as Subject } from "@/lib/exam-menu";

/**
 * Learning nav items (기출문제 / 요약노트 / 오답노트 / 내 기록).
 * 게시판은 별도 우측 노출이라 여기 포함 안 함.
 *
 * 표시 규칙:
 * - 한능검 / hub → legacy URLs (/exam, /notes, etc.)
 * - 단일 과목 시험 (한능검) → 위와 동일 (legacy) 또는 subject 단위
 * - 다과목 시험 페이지 (e.g. /9급-국가직) → null 반환 (학습 nav 숨김)
 * - 과목 컨텍스트 (e.g. /9급-국가직/국어) → 그 과목 디테일 URL
 */
function buildNavItems(
  examSlug: string | null,
  subjectSlugInUrl: string | null,
  isMultiSubjectExamPage: boolean,
): Array<{ href: string; label: string; match: string[] }> | null {
  if (isMultiSubjectExamPage) return null; // 시험 단위에선 학습 nav 숨김

  const isHistory = !examSlug || examSlug === "한능검";
  if (isHistory) {
    return [
      { href: "/exam", label: "기출문제", match: ["/exam", "/study", "/한능검"] },
      { href: "/notes", label: "요약노트", match: ["/notes"] },
      { href: "/blog", label: "블로그", match: ["/blog"] },
      { href: "/wrong-answers", label: "오답노트", match: ["/wrong-answers"] },
      { href: "/my-record", label: "내 기록", match: ["/my-record"] },
    ];
  }
  const base = `/${encodeURIComponent(examSlug)}`;
  const subjBase = subjectSlugInUrl ? `${base}/${encodeURIComponent(subjectSlugInUrl)}` : base;
  return [
    { href: `${subjBase}/exam`, label: "기출문제", match: [`${subjBase}/exam`] },
    { href: `${subjBase}/notes`, label: "요약노트", match: [`${subjBase}/notes`] },
    { href: `${subjBase}/wrong-answers`, label: "오답노트", match: [`${subjBase}/wrong-answers`] },
    { href: `${subjBase}/my-record`, label: "내 기록", match: [`${subjBase}/my-record`] },
  ];
}

const ink     = "var(--gc-ink)";
const subtle  = "var(--gc-subtle)";
const amber   = "var(--gc-amber)";
const paper   = "var(--gc-paper)";
const bg      = "var(--gc-bg)";
const hair    = "var(--gc-hairline)";

interface HeaderProps {
  examTypes: ExamType[];
  subjects: Subject[];
  children: React.ReactNode;
}

export default function Header({ examTypes, subjects, children }: HeaderProps) {
  const pathname = usePathname();
  const { loading, membership, preview } = useAccount();
  const navLabel = (label: string) => {
    if (preview || loading || membership?.is_premium || !["요약노트", "오답노트"].includes(label)) return label;
    return <>{label}<svg className="ml-1 inline-block align-[-1px] opacity-70" role="img" aria-label="이용권 필요" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
      <rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>
    </svg></>;
  };
  function openNotes(e: { preventDefault: () => void }) {
    setMobileOpen(false);
    if ((!preview && !membership?.is_premium) || pathname !== IMJIN_PATH) return;
    e.preventDefault();
    const url = new URL(window.location.href);
    url.searchParams.delete("view");
    if (url.href !== window.location.href) window.history.pushState(null, "", url);
    window.scrollTo(0, 0);
  }
  const [mobileOpen, setMobileOpen] = useState(false);
  const [homeSection, setHomeSection] = useState("");
  const programmingCraft = pathname === "/programming-craft/notes";
  const examSlug = programmingCraft ? "정보처리기능사" : getExamSlugFromPath(pathname);
  // Selector always visible. Default = 한능검 if no exam context (hub or site-wide pages).
  const DEFAULT_EXAM_SLUG = "한능검";
  const effectiveSlug = examSlug ?? DEFAULT_EXAM_SLUG;
  const currentExam = examTypes.find((e) => e.slug === effectiveSlug) ?? null;

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const isActive = (matches: string[]) =>
    matches.some((m) => pathname === m || pathname.startsWith(m + "/"));

  // getSubjectSlugFromPath: /[examSlug]/[subjectSlug]/... 형태일 때만 subjectSlug 반환
  // (legacy 사이트 라우트면 default "한국사" 반환, 그건 nav 분기에 영향 없음 — 한능검 분기로 가서 무시됨)
  const subjectSlugInUrl = programmingCraft ? "정보처리기능사" : getSubjectSlugFromPath(pathname);
  // 다과목 시험 페이지 (과목 미선택)인지 판정 — 학습 nav 숨김 조건
  const examData = examTypes.find((e) => e.slug === effectiveSlug);
  const liveSubjectCount = examData
    ? [
        ...examData.subjects.required,
        ...(examData.subjects.selectable ?? []),
      ].filter((r) => r.status === "live").length
    : 0;
  const isMultiSubjectExamPage =
    liveSubjectCount > 1 &&
    !subjectSlugInUrl &&
    pathname !== "/" &&
    !pathname.startsWith("/exam") &&
    !pathname.startsWith("/notes") &&
    !pathname.startsWith("/study") &&
    !pathname.startsWith("/wrong-answers") &&
    !pathname.startsWith("/my-record");

  const accountRoute = /^\/(login|account|auth|invite|admin\/passes)(\/|$)/.test(pathname);
  const isHistory = examSlug === "한능검" && !/^\/(blog|board|privacy|terms|about|admin|login|account|auth)(\/|$)/.test(pathname);
  const theme = pathname === "/certificates" ? "cert" : pathname === "/" || accountRoute ? undefined : pathname.startsWith("/civil-notes") ? "civil"
    : isHistory ? "history" : !currentExam ? undefined : currentExam.category === "civil" ? "civil" : "cert";
  const hub = accountRoute || pathname === "/certificates" || pathname === "/" || pathname.startsWith("/civil-notes") ||
    Boolean(theme && pathname.split("/").filter(Boolean).length === 1 && currentExam && !isHistory);
  const onHome = pathname === "/";
  useEffect(() => {
    if (!onHome) return;
    const syncHash = () => setHomeSection(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [onHome]);
  const hubActive = (item: {href: string; match: string[]; label: string}) =>
    onHome ? item.href === "/"+homeSection : isActive(item.match) ||
      (item.label === "9급 공무원" && theme === "civil") ||
      (item.label === "자격증" && theme === "cert");
  const navItems = hub ? [
    { href: onHome ? "/#history" : "/한능검", label: "한능검", match: ["/한능검"] },
    { href: onHome ? "/#civil" : "/9급-국가직", label: "9급 공무원", match: ["/9급-국가직","/9급-지방직","/civil-notes"] },
    { href: onHome ? "/#cert" : "/certificates", label: "자격증", match: ["/certificates"] },
    { href: "/blog", label: "블로그", match: ["/blog"] },
  ] : buildNavItems(effectiveSlug, subjectSlugInUrl, isMultiSubjectExamPage)?.map(item =>
    programmingCraft && item.label === "요약노트"
      ? { ...item, href: "/programming-craft/notes", match: ["/programming-craft/notes"] }
      : item
  );

  return (
    <>
      <header data-exam-theme={theme}
        className="sticky top-0 z-50 backdrop-blur-xl"
        style={{
          background: "var(--home-header, rgba(245, 239, 228, 0.92))",
          borderBottom: `1px solid ${hair}`,
        }}
      >
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center gap-0.5 min-[400px]:gap-1.5 sm:gap-4 xl:gap-8 px-1.5 min-[400px]:px-2.5 sm:px-5 xl:px-8">
          {/* Logo */}
          <Link
            href="/"
            prefetch={false}
            aria-label="기출노트 홈"
            className="flex h-11 shrink-0 items-center"
          >
            <BrandLogo className="h-auto w-[84px] min-[360px]:w-[96px] min-[400px]:w-[104px] sm:w-[124px] xl:w-[136px]" />
          </Link>

          {/* Exam selector — always visible, default = 한능검 */}
          {hub && <nav aria-label="시험" className="hidden lg:flex items-center gap-1 ml-3 font-bold text-[16px]">
            {navItems?.slice(0,3).map(item => <Link key={item.href} href={item.href}
              onClick={()=>{if(onHome)setHomeSection(item.href.slice(1))}} aria-current={hubActive(item) ? "location" : undefined}
              className="rounded-xl px-4 py-2 whitespace-nowrap hover:bg-blue-50 hover:text-blue-600" style={{color:hubActive(item) ? amber : undefined,background:hubActive(item) ? "var(--gc-amber-soft)" : undefined}}>{item.label}</Link>)}
          </nav>}
          {!hub && theme && <Link className="hidden sm:block font-bold whitespace-nowrap text-[var(--gc-amber)]" href={currentExam?.routes.main ?? "/한능검"}>{programmingCraft ? "프로그래밍기능사" : currentExam?.shortLabel ?? "한능검"}</Link>}
          {!onHome && <ExamSelector
            simple={hub || !!theme}
            current={hub ? null : currentExam}
            currentSubjectSlug={subjectSlugInUrl}
            examTypes={examTypes}
            subjects={subjects}
          />}

          {/* On smaller screens this link is in the menu. */}
          {!hub && !theme && <Link
            href="/9급-국가직"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full font-sans-kr no-underline transition-all shrink-0 hover:scale-[1.03] text-[14px]"
            style={{
              border: `1.5px solid ${amber}`,
              color: amber,
              padding: "5px 10px",
              fontWeight: 600,
              letterSpacing: "-0.01em",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = amber;
              e.currentTarget.style.color = paper;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = amber;
            }}
            aria-label="9급 공무원 시험 페이지로 이동"
          >
            <span className="lg:hidden xl:inline">←&nbsp;9급 공무원 시험</span>
            <span className="hidden lg:inline xl:hidden">9급 공무원</span>
          </Link>}

          {/* Desktop Nav (학습 메뉴) — 다과목 시험 페이지에선 숨김 */}
          {navItems && !hub && (
            <nav className="hidden lg:flex items-center gap-4 xl:gap-7 shrink-0">
              {navItems.map(({ href, label, match }) => {
                const active = isActive(match);
                return (
                  <StudyLink
                    key={href}
                    href={href}
                    onNavigate={href === "/notes" ? openNotes : undefined}
                    className="font-sans-kr no-underline transition-colors"
                    style={{
                      color: active ? ink : subtle,
                      fontSize: 15,
                      fontWeight: active ? 700 : 500,
                      padding: "8px 2px",
                      borderBottom: active
                        ? `2px solid ${amber}`
                        : "2px solid transparent",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {navLabel(label)}
                  </StudyLink>
                );
              })}
            </nav>
          )}

          <div className="flex-1" />

          {hub && <Link href="/blog" className="hidden lg:block text-[15px] font-medium text-[var(--gc-subtle)] hover:text-blue-600">블로그</Link>}
          {/* 게시판 — 항상 우측 별도 노출 */}
          <Link
            href="/board"
            className="hidden lg:flex font-sans-kr items-center gap-1 shrink-0 no-underline transition-colors"
            style={{
              color: pathname.startsWith("/board") ? ink : subtle,
              fontSize: 15,
              fontWeight: pathname.startsWith("/board") ? 700 : 500,
              padding: "8px 2px",
              borderBottom: pathname.startsWith("/board")
                ? `2px solid ${amber}`
                : "2px solid transparent",
            }}
          >
            게시판
          </Link>

          <AccountLink />
          {/* PWA 설치 버튼 — 게시판 옆 amber fill, 환경별 분기 */}
          <PWAInstallButton variant="desktop" />

          {/* PWA 모바일 헤더 아이콘 — 햄버거 좌측 */}
          <PWAInstallButton variant="mobile" />

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden flex shrink-0 items-center justify-center w-9 h-9 rounded-lg transition-colors"
            style={{ color: ink }}
            aria-label="메뉴"
          >
            {mobileOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            )}
          </button>
        </div>
        {hub && <nav aria-label="시험 분야" className="lg:hidden grid grid-cols-3 gap-1 px-3 pb-2">
          {navItems?.slice(0,3).map(item => <Link key={item.href} href={item.href} onClick={()=>{setMobileOpen(false);if(onHome)setHomeSection(item.href.slice(1));}} aria-current={hubActive(item) ? "location" : undefined}
            className="rounded-lg py-2.5 text-center font-bold text-sm border border-[var(--gc-hairline)] hover:text-blue-600"
            style={{background:hubActive(item) ? "var(--gc-amber-soft)" : "var(--gc-paper)",color:hubActive(item) ? amber : ink}}>{item.label}</Link>)}
        </nav>}
      </header>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0"
            style={{ background: "rgba(20, 15, 10, 0.35)", backdropFilter: "blur(4px)" }}
            onClick={() => setMobileOpen(false)}
          />
          <nav
            className="absolute left-0 right-0 animate-fade-in"
            style={{
              top: hub ? 116 : 68,
              background: paper,
              borderBottom: `1px solid ${hair}`,
              boxShadow: "0 20px 40px rgba(20,15,10,0.12)",
            }}
          >
            <div className="mx-auto max-w-[1280px] px-6 py-3">
              {!hub && theme && <Link className="block font-bold py-3 text-[var(--gc-amber)]" href={currentExam?.routes.main ?? "/한능검"}>{currentExam?.shortLabel ?? "한능검"} 홈</Link>}
              {(hub ? navItems?.slice(3) ?? [] : navItems ?? []).map(({ href, label, match }) => {
                const active = isActive(match);
                return (
                  <StudyLink
                    key={href}
                    href={href}
                    onNavigate={href === "/notes" ? openNotes : undefined}
                    className="flex items-center no-underline transition-colors"
                    style={{
                      padding: "14px 4px",
                      fontSize: 16,
                      fontWeight: active ? 700 : 500,
                      color: active ? ink : subtle,
                      borderBottom: `1px solid ${hair}`,
                      fontFamily: "var(--gc-font-sans)",
                    }}
                  >
                    <span>{navLabel(label)}</span>
                    {active && (
                      <span
                        className="ml-auto w-1.5 h-1.5 rounded-full"
                        style={{ background: amber }}
                      />
                    )}
                  </StudyLink>
                );
              })}
              {!hub && !theme && <Link
                href="/9급-국가직"
                className="flex items-center no-underline transition-colors"
                style={{
                  padding: "14px 4px",
                  fontSize: 16,
                  fontWeight: 700,
                  color: amber,
                  borderBottom: `1px solid ${hair}`,
                }}
              >
                <span>9급 공무원 시험 →</span>
              </Link>}
              <Link
                href="/board"
                className="flex items-center no-underline transition-colors"
                style={{
                  padding: "14px 4px",
                  fontSize: 16,
                  fontWeight: pathname.startsWith("/board") ? 700 : 500,
                  color: pathname.startsWith("/board") ? ink : subtle,
                  borderBottom: `1px solid ${hair}`,
                }}
              >
                <span>게시판</span>
                {pathname.startsWith("/board") && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: amber }} />
                )}
              </Link>
            </div>
          </nav>
        </div>
      )}
      {theme !== "civil" && theme !== "cert" && children}
    </>
  );
}
