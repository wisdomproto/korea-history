"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { atlasHref } from "@/lib/atlas-navigation";
import StudyLink from "@/components/StudyLink";
import SourceGallery from "./sources/SourceGallery";
import { IMJIN_NOTE, IMJIN_PATH, findImjinEvent, imjinEvent, imjinHref } from "@/lib/imjin";
import { findMaterial, materials } from "./imjin/materials";

interface NoteItem {
  id: string;
  title: string;
  eraLabel: string;
  sectionId: string;
  questionCount: number;
  keywords?: string[];
}

const SECTION_META: Record<string, { color: string; dotColor: string }> = {
  s1: { color: "border-l-violet-500", dotColor: "bg-violet-500" },
  s2: { color: "border-l-blue-500", dotColor: "bg-blue-500" },
  s3: { color: "border-l-cyan-500", dotColor: "bg-cyan-500" },
  s4: { color: "border-l-emerald-500", dotColor: "bg-emerald-500" },
  s5: { color: "border-l-amber-500", dotColor: "bg-amber-500" },
  s6: { color: "border-l-orange-500", dotColor: "bg-orange-500" },
  s7: { color: "border-l-red-500", dotColor: "bg-red-500" },
};

const SECTION_ORDER = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"];

interface Props {
  notes: NoteItem[];
  grouped: Record<string, NoteItem[]>;
}

export default function NotesHome({ notes, grouped }: Props) {
  const [search, setSearch] = useState("");
  const [section, setSection] = useState("all");
  const selectedMaterial = findMaterial(search);
  const selectedEvent = selectedMaterial ? imjinEvent(materials[selectedMaterial].event) : findImjinEvent(search);
  const eventLink = selectedEvent ? imjinHref(selectedEvent.id) : IMJIN_PATH;

  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(window.location.search);
      setSearch(params.get("q") ?? "");
      const sectionId = params.get("section") ?? "";
      setSection(SECTION_ORDER.includes(sectionId) ? sectionId : "all");
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function filter(term: string, id: string) {
    setSearch(term);
    setSection(id);
    const url = new URL(window.location.href);
    url.hash = "";
    if (term) url.searchParams.set("q", term); else url.searchParams.delete("q");
    if (id !== "all") url.searchParams.set("section", id); else url.searchParams.delete("section");
    window.history.replaceState(null, "", url);
  }

  const displayGroups = useMemo(() => {
    if (!search.trim() && section === "all") return grouped;
    const normalized = search.trim().toLowerCase().replace(/\s+/g, "");
    const filtered = notes.filter((n) => (section === "all" || n.sectionId === section) &&
      ((n.id === IMJIN_NOTE && selectedEvent) ||
      `${n.title} ${n.eraLabel} ${n.keywords?.join(" ") ?? ""}`.toLowerCase().replace(/\s+/g, "").includes(normalized)));
    const g: Record<string, NoteItem[]> = {};
    for (const n of filtered) {
      if (!g[n.sectionId]) g[n.sectionId] = [];
      g[n.sectionId].push(n);
    }
    return g;
  }, [notes, grouped, search, section, selectedEvent]);

  const totalFiltered = Object.values(displayGroups).reduce((s, arr) => s + arr.length, 0);

  const exact = search.trim() && Object.values(displayGroups).flat().find(n =>
    n.title.replace(/\s/g, "") === search.replace(/\s/g, ""));
  const onlyNote = exact || (totalFiltered === 1 && Object.values(displayGroups)[0]?.[0]);
  const mapLink = onlyNote && !selectedEvent ? atlasHref(onlyNote.id) : "/notes/atlas";

  // Scroll to hash section on mount (e.g., /notes#s1)
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      // Small delay to ensure DOM is rendered
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          // Brief highlight effect
          el.classList.add("ring-2", "ring-emerald-400", "ring-offset-2", "rounded-2xl");
          setTimeout(() => el.classList.remove("ring-2", "ring-emerald-400", "ring-offset-2", "rounded-2xl"), 2000);
        }
      }, 100);
    }
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">한능검 요약노트</h1>
          <p className="text-sm text-gray-400">시대별 핵심 정리 · {notes.length}편 무료</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2.5 rounded-2xl border border-gray-200/80 bg-white px-4 py-3 mb-5">
        <svg className="h-4 w-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="노트·사료 검색 (한산도, 난중일기 등)"
          value={search}
          aria-label="요약노트 검색"
          onChange={(e) => filter(e.target.value, section)}
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
        />
        {search && (
          <>
            <span className="text-xs text-slate-400 font-medium shrink-0">{totalFiltered}개</span>
            <button aria-label="검색어 지우기" onClick={() => filter("", section)} className="text-slate-400 hover:text-slate-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Note list */}
      <div className="mb-4 flex flex-wrap gap-2">
        {["all", ...SECTION_ORDER].map(id => <button key={id} onClick={() => filter(search, id)} aria-pressed={section===id} className={`rounded-full px-3 py-2 text-xs font-bold ${section===id ? "bg-emerald-700 text-white" : "bg-white border border-gray-200 text-slate-600"}`}>{id==="all" ? "전체 시대" : grouped[id]?.[0]?.eraLabel ?? id}</button>)}
        <StudyLink href={mapLink} eventId={selectedEvent?.id} className="ml-auto py-2 px-2 text-sm font-bold text-teal-800 hover:underline">전체 연대표 · 역사 지도 →</StudyLink>
      </div>
      {!search && <SourceGallery mode="all" />}
      {!search && section === "all" && <Link href={imjinHref("hansan", true)}
        className="relative mb-6 flex min-h-32 items-center justify-between gap-3 overflow-hidden rounded-2xl bg-[#143e38] px-5 py-5 text-white sm:px-7">
        <span aria-hidden="true" className="absolute inset-0" style={{background: "linear-gradient(95deg,#123c36 8%,rgba(19,61,54,.94) 32%,rgba(19,61,54,.26) 90%),url(/history-map/east-asia-relief.webp) 54% 75% / 145% auto"}}/>
        <span className="relative">
          <span className="text-xs font-bold text-amber-200">조선 전기 · 임진왜란과 정유재란</span>
          <strong className="font-serif-kr my-1 block text-xl font-extrabold sm:text-2xl">지도에서 만나는 한산도 대첩</strong>
          <span className="text-sm">요약노트와 유물 사진을 보고 기출 풀기</span>
        </span>
        <span className="relative text-2xl">→</span>
      </Link>}
      {SECTION_ORDER.map((sectionId) => {
        const sectionNotes = displayGroups[sectionId];
        if (!sectionNotes || sectionNotes.length === 0) return null;
        const meta = SECTION_META[sectionId] || SECTION_META.s1;
        const eraLabel = sectionNotes[0].eraLabel;

        return (
          <section key={sectionId} id={sectionId} className="mb-6 scroll-mt-4 transition-all duration-500">
            <div className="flex items-center gap-2 mb-2.5 px-1">
              <div className={`h-3 w-3 rounded-full ${meta.dotColor}`} />
              <h2 className="text-base font-bold text-slate-800">{eraLabel}</h2>
              <span className="text-xs text-slate-400">{sectionNotes.length}개</span>
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {sectionNotes.map((note) => note.id === IMJIN_NOTE ? (
                <div key={note.id} className="flex items-center gap-3 rounded-2xl border border-teal-200 bg-[#f9fcf6] px-4 py-3">
                  <Link href={selectedMaterial ? eventLink + "&material=" + selectedMaterial : eventLink} className="flex min-w-0 flex-1 items-center gap-2 hover:underline">
                    {selectedMaterial && <img src={"/imjin/" + selectedMaterial + "-thumb.webp"} alt="" className="h-14 w-12 rounded-md object-cover" />}
                    <span>
                      <strong className="block text-sm text-teal-950">{selectedMaterial ? materials[selectedMaterial].title : note.title + (selectedEvent ? " › " + selectedEvent.title : "")}</strong>
                      <span className="text-xs text-teal-800">{selectedMaterial ? selectedEvent?.title + " · " + materials[selectedMaterial].type + " 보기" : selectedEvent?.summary ?? "연대표 · 역사 지도 · 사료와 기출"}</span>
                    </span>
                  </Link>
                  <Link href={imjinHref(selectedEvent?.id ?? "imjin", true)} className="shrink-0 rounded-lg border border-teal-200 bg-white px-3 py-2 text-xs font-bold text-teal-800">지도 보기 →</Link>
                </div>
              ) : (
                <Link
                  key={note.id}
                  href={`/notes/${note.id}`}
                  className={`flex items-center justify-between rounded-2xl border-l-4 bg-white border border-gray-200/80 px-4 py-4 sm:py-3 hover:shadow-md hover:-translate-y-0.5 transition-all min-h-[52px] ${meta.color}`}
                >
                  <span className="font-semibold text-sm sm:text-sm text-slate-800 leading-snug">{note.title}</span>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    {note.questionCount > 0 && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 sm:py-0.5 text-[11px] sm:text-[10px] font-bold text-emerald-600">
                        기출 {note.questionCount}
                      </span>
                    )}
                    <svg className="h-4 w-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      {totalFiltered === 0 && search && (
        <div className="py-16 text-center">
          <p className="text-sm text-slate-400">검색 결과가 없습니다</p>
        </div>
      )}
    </div>
  );
}
