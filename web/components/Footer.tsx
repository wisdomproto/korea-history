import Link from "next/link";
import StudyLink from "./StudyLink";
import { getAllExamNumbers } from "@/lib/data";

const FOOTER_COLS: { t: string; items: { label: string; href: string }[] }[] = [
  {
    t: "시험별 학습",
    items: [
      { label: "한능검", href: "/한능검" },
      { label: "9급 국가직", href: "/9급-국가직" },
      { label: "자격증", href: "/certificates" },
      { label: "9급 일반행정", href: "/9급-국가직-일반행정" },
      { label: "공무원 요약노트", href: "/civil-notes" },
      { label: "한능검 기출문제",  href: "/exam" },
      { label: "한능검 요약노트",  href: "/notes" },
      { label: "블로그",    href: "/blog" },
      { label: "오답노트",  href: "/wrong-answers" },
      { label: "내 기록",   href: "/my-record" },
    ],
  },
  {
    t: "한능검 회차별 기출",
    items: [
      { label: "전체 회차",   href: "/exam" },
    ],
  },
  {
    t: "인기 요약노트",
    items: [
      { label: "병자호란",       href: "/notes/s3-09" },
      { label: "세종대왕 업적",  href: "/notes/s3-02" },
      { label: "대동법",         href: "/notes/s3-11" },
      { label: "6월민주항쟁",    href: "/notes/s7-12" },
      { label: "대한제국",       href: "/notes/s5-04" },
      { label: "경국대전",       href: "/notes/s3-04" },
      { label: "전체 노트",      href: "/notes" },
      { label: "연대표 · 역사 지도", href: "/notes/atlas" },
    ],
  },
  {
    t: "정보",
    items: [
      { label: "사이트 소개",      href: "/about" },
      { label: "게시판",           href: "/board" },
      { label: "개인정보처리방침", href: "/privacy" },
      { label: "이용약관",         href: "/terms" },
      { label: "문의",             href: "mailto:kil210@tangobook.co.kr" },
    ],
  },
];

export default function Footer() {
  const examNumbers = getAllExamNumbers();
  const columns = FOOTER_COLS.map((col, index) => index === 1 ? {...col, items:[...examNumbers.slice(0,5).map(n=>({label:`제${n}회 1번`,href:`/exam/${n}/1`})),...col.items]} : col);
  return (
    <footer
      style={{
        background: "var(--gc-bg-deep)",
        borderTop: "1px solid var(--gc-hairline)",
        marginTop: 80,
      }}
    >
      <div
        className="mx-auto max-w-[1280px] px-6 md:px-8"
        style={{
          padding: "48px 24px 32px",
          fontFamily: "var(--gc-font-sans)",
          color: "var(--gc-subtle)",
          fontSize: 13,
        }}
      >
        <div className="flex flex-col md:flex-row gap-10 md:gap-20 mb-8">
          <div className="max-w-[320px]">
            <div style={{ marginBottom: 8 }}>
              <span
                className="font-serif-kr"
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: "var(--gc-ink)",
                  letterSpacing: "-0.03em",
                }}
              >
                기출노트
              </span>
            </div>
            <div style={{ lineHeight: 1.7 }}>
              <b style={{ color: "var(--gc-ink)" }}>기출노트</b>는 한능검과 공무원, 자격증 시험을 위한 학습 플랫폼입니다.
              시험별 기출문제를 풀고 요약노트와 오답노트로 복습하세요.{" "}
              1인 개발자가 직접 운영합니다 ·{" "}
              <a
                href="/about"
                style={{ color: "var(--gc-amber)", textDecoration: "underline" }}
              >
                사이트 소개
              </a>
            </div>
          </div>
          <div className="flex gap-10 md:gap-16 flex-1 md:justify-end flex-wrap">
            {columns.map((col) => (
              <div key={col.t}>
                <div
                  style={{
                    color: "var(--gc-ink)",
                    fontWeight: 700,
                    marginBottom: 12,
                    fontSize: 13,
                  }}
                >
                  {col.t}
                </div>
                {col.items.map((i) => {
                  const ItemLink = i.href === "/notes/atlas" || (i.href === "/notes" && i.label === "요약노트") ? StudyLink : Link;
                  return (
                  <div key={i.label} style={{ marginBottom: 6 }}>
                    <ItemLink
                      href={i.href}
                      className="no-underline transition-colors hover:text-[color:var(--gc-ink)]"
                      style={{ color: "var(--gc-subtle)" }}
                    >
                      {i.label}
                    </ItemLink>
                  </div>
                );})}
              </div>
            ))}
          </div>
        </div>

        <div
          className="font-mono-kr flex flex-col md:flex-row justify-between gap-2"
          style={{
            paddingTop: 24,
            borderTop: "1px solid var(--gc-hairline)",
            fontSize: 11,
            letterSpacing: "0.05em",
          }}
        >
          <div>© {new Date().getFullYear()} gcnote.co.kr · All rights reserved</div>
          <div>한국사능력검정시험은 국사편찬위원회 주관 시험입니다</div>
        </div>
      </div>
    </footer>
  );
}
