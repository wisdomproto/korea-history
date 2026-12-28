import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import {getAllExamNumbers} from "@/lib/data";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import SideRails from "@/components/SideRails";
import AuthProvider from "@/components/AuthProvider";
import MembershipNotice from "@/components/MembershipNotice";
import { examMenu } from "@/lib/exam-menu";
import "./globals.css";
import "./exam-theme.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://gcnote.co.kr"),
  title: {
    default: "기출노트 | 시험별 기출문제와 요약노트",
    // suffix에서 "한능검" 제거 — 공무원/자격증 페이지의 page-level title과 충돌 회피.
    // 한능검 페이지는 page-level title에 이미 "한능검" 포함되어 사이트와이드 시그널 손실 없음.
    template: "%s | 기출노트",
  },
  description: "기출노트에서 한능검, 공무원, 자격증 기출문제를 풀고 요약노트와 오답노트로 복습하세요.",
  keywords: ["기출노트", "기출문제", "요약노트", "오답노트"],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon-16.png?v=noti1", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png?v=noti1", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png?v=noti1", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png?v=noti1", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png?v=noti1",
    shortcut: "/favicon-32.png?v=noti1",
  },
  appleWebApp: {
    capable: true,
    title: "기출노트",
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "기출노트",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#F5EFE4",
};

// Site-wide Organization + WebSite structured data (applies to every page)
const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": "https://gcnote.co.kr/#organization",
      name: "기출노트",
      alternateName: ["gcnote", "기출노트 한능검"],
      url: "https://gcnote.co.kr",
      description:
        "한능검, 공무원, 자격증 기출문제와 요약노트를 제공하는 학습 플랫폼입니다.",
      logo: "https://gcnote.co.kr/icon-512.png?v=noti1",
      foundingDate: "2025-09-01",
      founder: {
        "@type": "Person",
        name: "기출노트 운영자",
        email: "kil210@tangobook.co.kr",
        jobTitle: "Founder & Web Developer",
      },
      contactPoint: {
        "@type": "ContactPoint",
        email: "kil210@tangobook.co.kr",
        contactType: "customer support",
        availableLanguage: ["Korean"],
      },
      knowsAbout: [
        "한국사",
        "한국사능력검정시험",
        "한능검",
        "한국사 학습",
        "역사 교육", "공무원 시험", "자격증 시험",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://gcnote.co.kr/#website",
      name: "기출노트",
      alternateName: ["기출노트 한능검", "GCNote"],
      url: "https://gcnote.co.kr",
      inLanguage: "ko-KR",
      publisher: { "@id": "https://gcnote.co.kr/#organization" },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        {/* Design system fonts — Noto Serif KR (headlines), Pretendard (body), JetBrains Mono (labels) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
          rel="stylesheet"
        />
        {/* AdSense — SDK 항상 로드 (심사 위해 필수). 광고 표시는 NEXT_PUBLIC_ADSENSE_ENABLED + slot 기반 */}
        <meta name="google-adsense-account" content="ca-pub-6002059361162458" />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6002059361162458" crossOrigin="anonymous" />
        {/* AdFit (카카오 애드핏) — 2026-06-27 비활성 (쿠팡 광고 우선). SDK 로드 제거. */}
        <meta name="naver-site-verification" content="e79f5c36354d88f45d3cd7b622df34f3d570a336" />
        {/* Schema.org Organization + WebSite — brand entity signal for "기출노트" */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_SCHEMA) }}
        />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-CJ7V236NQV" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-CJ7V236NQV');`,
          }}
        />
        <script src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js" async />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.addEventListener('load',function(){if(window.Kakao&&!window.Kakao.isInitialized()){window.Kakao.init('${process.env.NEXT_PUBLIC_KAKAO_JS_KEY || ""}');}});`,
          }}
        />
        {/* PWA Service Worker — Chrome installability 충족 + 정적 자원 캐싱 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}`,
          }}
        />
      </head>
      <body className="antialiased">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Header {...examMenu()}>
              <AnnouncementBar available={getAllExamNumbers()} />
            </Header>
            <MembershipNotice />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5">
              {children}
            </main>
            <SideRails />
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
