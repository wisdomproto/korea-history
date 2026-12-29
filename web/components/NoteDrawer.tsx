"use client";

import { NoteActivity } from "@/components/StudyActivity";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { RelatedNoteLink } from "./QuestionCard";
import { useAccount } from "./AuthProvider";
import { PassPrompt } from "./PremiumGate";
import { syncServerSession } from "@/lib/session-sync";
import { supabase } from "@/lib/supabase";

interface Props {
  notes: RelatedNoteLink[];
  open: boolean;
  onClose: () => void;
  noteSlug?: string;
  course?: boolean;
  /** href resolver for "전체 노트 페이지로" link. Default `/notes/${id}` (한능검). */
  fullPageHref?: (note: RelatedNoteLink) => string;
}

/**
 * Right-side slide-in drawer for related notes.
 * - Mobile: full-screen.
 * - Tablet/Desktop: 80vw (max 1280px).
 * - All notes shown expanded inline (no collapse) — body uses .note-content
 *   class so globals.css note styling (table, details, badge, keyword,
 *   highlight, timeline …) renders identically to /notes/[noteId] page.
 * - Inner <details> elements are forced open so users see all content.
 * - Closes on ESC, backdrop click, or ✕ button. Body scroll locked.
 */
export default function NoteDrawer({
  notes,
  open,
  onClose,
  noteSlug,
  course,
  fullPageHref,
}: Props) {
  const { user, membership, loading, preview } = useAccount();
  const allowed = open && (preview || (user && membership?.is_premium));
  const query = new URLSearchParams();
  if (noteSlug) query.set("slug", noteSlug);
  if (course) query.set("course", "1");
  for (const note of notes) query.append("id", noteSlug ? note.sectionId : note.id);
  const url = "/api/notes?" + query;
  const [data, setData] = useState<{html: string[]; css: string; url: string} | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setData(null);
    setFailed(false);
    if (!allowed) return;
    const controller = new AbortController();
    async function load() {
      if (!preview) {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session || !await syncServerSession(session.access_token)) throw Error();
      }
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!response.ok) {
        window.dispatchEvent(new Event("gcnote:refresh-account"));
        throw Error();
      }
      const result = await response.json();
      if (!controller.signal.aborted) setData({ ...result, url });
    }
    void load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [allowed, url, user?.id, preview]);
  const content = allowed && data?.url === url ? data : null;
  const extraCSS = content?.css;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  if (notes.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex"
      style={{ background: "rgba(20, 15, 10, 0.55)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <aside
        className="relative ml-auto w-full md:w-[80vw] md:max-w-[1280px] h-full flex flex-col shadow-2xl"
        style={{
          background: "var(--gc-paper)",
          animation: "slideInRight 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* civil topic embedded CSS (cream/amber design system) */}
        {content && <NoteActivity key={url} />}
        {extraCSS && <style dangerouslySetInnerHTML={{ __html: `@scope (.civil-drawer-body) { ${extraCSS} }` }} />}
        {/* Header */}
        <div className="px-6 py-4 border-b border-amber-100 bg-gradient-to-br from-amber-50 to-orange-50 shrink-0 flex items-center gap-3">
          <span className="text-xl">📝</span>
          <div className="flex-1 min-w-0">
            <h2 className="font-serif-kr font-bold text-slate-900 text-lg leading-tight">
              관련 요약노트
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
              {notes.length}편 · 관련 핵심 단원 · ESC로 닫기
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-amber-100/80 flex items-center justify-center text-slate-700 transition-colors shrink-0"
            aria-label="닫기"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body — 모든 노트 일렬, 다 펼쳐진 상태 */}
        <div className="flex-1 overflow-y-auto">
          {!loading && (!allowed || failed) ? <div className="px-4">
            <PassPrompt feature="요약노트" destination={fullPageHref?.(notes[0])} unavailable={failed && Boolean(allowed)} />
          </div> : !content ? <p role="status" className="p-8 text-center">요약노트 확인 중…</p> : notes.map((note, idx) => (
            <article
              key={note.id}
              className={
                idx > 0
                  ? "border-t-2 border-amber-100"
                  : ""
              }
            >
              <header className="px-6 pt-6 pb-3">
                <div className="text-[11px] text-amber-700 font-mono font-bold tracking-wider uppercase">
                  {note.eraLabel}
                </div>
                <h3 className="font-serif-kr font-bold text-slate-900 text-2xl mt-1 leading-tight">
                  {note.title}
                </h3>
              </header>
              <div className="px-6 pb-6">
                <div
                  className={extraCSS ? "civil-drawer-body overflow-x-auto" : "note-content"}
                  dangerouslySetInnerHTML={{ __html: expandAllDetails(content.html[idx]) }}
                />
                <Link
                  href={fullPageHref ? fullPageHref(note) : `/notes/${note.id}`}
                  className="inline-flex items-center gap-1.5 mt-6 text-sm font-bold text-amber-700 hover:text-amber-900 transition-colors"
                >
                  전체 노트 페이지로
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </aside>
      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}

/**
 * Force all <details> elements in note HTML to be open by default,
 * so users see full content (timeline, table, list ...) without clicking.
 * Idempotent: skips elements that already have an `open` attribute.
 */
function expandAllDetails(html: string): string {
  return html.replace(/<details(?![^>]*\bopen\b)([^>]*)>/gi, "<details open$1>");
}
