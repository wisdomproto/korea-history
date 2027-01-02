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
import { getExamSlugFromPath, getSubjectSlugFromPath, isSiteWideRoute } from "@/lib/exam-context";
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
  isExamLanding: boolean,
  isContainer: boolean,
): Array<{ href: string; label: string; match: string[] }> | null {
  if (isContainer || examSlug === "운전면허") return null;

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
  if (!subjectSlugInUrl) return [
    ...(!isExamLanding ? [{ href: `${base}#exam-subjects`, label: "과목 선택", match: [] }] : []),
    { href: `${base}/wrong-answers`, label: "오답노트", match: [`${base}/wrong-answers`] },
    { href: `${base}/my-record`, label: "내 기록", match: [`${base}/my-record`] },
  ];
  const subjBase = `${base}/${encodeURIComponent(subjectSlugInUrl)}`;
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
    if (!mobileOpen) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const desktop=window.matchMedia("(min-width:1024px)");
    const close=()=>{if(desktop.matches)setMobileOpen(false)};
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")setMobileOpen(false)};
    desktop.addEventListener("change",close);
    document.addEventListener("keydown",escape);
    return ()=>{document.body.style.overflow=previous;desktop.removeEventListener("change",close);document.removeEventListener("keydown",escape);};
  }, [mobileOpen]);

  const isActive = (matches: string[]) => {
    const current = decodeURI(pathname);
    return matches.some((match) => {const target=decodeURI(match); return current===target || current.startsWith(target+"/");});
  };

  // getSubjectSlugFromPath: /[examSlug]/[subjectSlug]/... 형태일 때만 subjectSlug 반환
  // (legacy 사이트 라우트면 default "한국사" 반환, 그건 nav 분기에 영향 없음 — 한능검 분기로 가서 무시됨)
  const subjectSlugInUrl = programmingCraft ? "정보처리기능사" : getSubjectSlugFromPath(pathname);
  // Exam landing already offers all learning actions in its subject cards.
  const isExamLanding = !!currentExam && !subjectSlugInUrl && pathname.split("/").filter(Boolean).length === 1;

  const sharedRoute = isSiteWideRoute(pathname);
  const isHistory = examSlug === "한능검" && !sharedRoute;
  const onHome = pathname === "/";
  const historyHome = pathname === "/한능검" || pathname === "/"+encodeURIComponent("한능검");
  const civilHome = examSlug === "9급-공무원";
  const certificateHome = pathname === "/certificates";
  const categoryHome = onHome || historyHome || civilHome || certificateHome;
  const theme = certificateHome ? "cert" : onHome || sharedRoute ? "hub" : civilHome || pathname.startsWith("/civil-notes") ? "civil"
    : isHistory ? "history" : !currentExam ? undefined : currentExam.category === "civil" ? "civil" : "cert";
  const hub = categoryHome || sharedRoute || pathname.startsWith("/civil-notes");
  const examHome = currentExam ? currentExam.routes.main + (subjectSlugInUrl && effectiveSlug !== "한능검" ? "#exam-subjects" : "") : "/한능검";
  const hubActive = (item: {href: string; match: string[]; label: string}) =>
    !onHome && (isActive(item.match) ||
      (item.label === "한능검" && historyHome) ||
      (item.label === "9급 공무원" && theme === "civil") ||
      (item.label === "자격증" && theme === "cert"));
  const navItems = hub ? [
    { href: "/한능검", label: "한능검", match: ["/한능검"] },
    { href: "/9급-공무원", label: "9급 공무원", match: ["/9급-공무원","/9급-국가직","/9급-지방직","/civil-notes"] },
    { href: "/certificates", label: "자격증", match: ["/certificates"] },
    { href: "/blog", label: "블로그", match: ["/blog"] },
  ] : buildNavItems(effectiveSlug, subjectSlugInUrl, isExamLanding, !!currentExam?.isContainer)?.map(item =>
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
              aria-current={hubActive(item) ? "location" : undefined}
              className="rounded-xl px-4 py-2 whitespace-nowrap hover:bg-blue-50 hover:text-blue-600" style={{color:hubActive(item) ? amber : undefined,background:hubActive(item) ? "var(--gc-amber-soft)" : undefined}}>{item.label}</Link>)}
          </nav>}
          {!hub && theme && <Link className="hidden sm:block font-bold truncate max-w-[130px] xl:max-w-[220px] text-[var(--gc-amber)]" title={currentExam?.shortLabel} href={examHome}>{programmingCraft ? "프로그래밍기능사" : currentExam?.shortLabel ?? "한능검"}</Link>}
          {!hub && <ExamSelector
            simple={hub || !!theme}
            current={hub ? null : currentExam}
            currentSubjectSlug={subjectSlugInUrl}
            examTypes={examTypes}
            subjects={subjects}
          />}

          {/* Desktop Nav (학습 메뉴) — 다과목 시험 페이지에선 숨김 */}
          {navItems && !hub && (
            <nav className="hidden lg:flex items-center gap-3 xl:gap-5 shrink-0">
              {navItems.map(({ href, label, match }) => {
                const active = isActive(match);
                return (
                  <StudyLink
                    key={href}
                    href={href}
                    onNavigate={href === "/notes" ? openNotes : undefined}
                    className="font-sans-kr no-underline transition-colors"
                    aria-current={active ? "page" : undefined}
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

          {hub && <Link href="/blog" aria-current={pathname.startsWith("/blog")?"page":undefined} className="hidden lg:block text-[15px] font-medium text-[var(--gc-subtle)] hover:text-blue-600">블로그</Link>}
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
            aria-label="메뉴" aria-expanded={mobileOpen} aria-controls="mobile-site-menu"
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
          {navItems?.slice(0,3).map(item => <Link key={item.href} href={item.href} onClick={()=>setMobileOpen(false)} aria-current={hubActive(item) ? "location" : undefined}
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
            id="mobile-site-menu" className="absolute left-0 right-0 animate-fade-in overflow-y-auto"
            style={{
              top: hub ? 116 : 68,
              maxHeight: `calc(100dvh - ${hub ? 116 : 68}px)`,
              background: paper,
              borderBottom: `1px solid ${hair}`,
              boxShadow: "0 20px 40px rgba(20,15,10,0.12)",
            }}
          >
            <div className="mx-auto max-w-[1280px] px-6 py-3">
              {!hub && theme && <Link className="block font-bold py-3 text-[var(--gc-amber)]" href={examHome}>{currentExam?.shortLabel ?? "한능검"} 홈</Link>}
              {(hub ? navItems?.slice(3) ?? [] : navItems ?? []).map(({ href, label, match }) => {
                const active = isActive(match);
                return (
                  <StudyLink
                    key={href}
                    href={href}
                    onNavigate={href === "/notes" ? openNotes : undefined}
                    className="flex items-center no-underline transition-colors"
                    aria-current={active ? "page" : undefined}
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
      {(isHistory || onHome) && children}
    </>
  );
}
