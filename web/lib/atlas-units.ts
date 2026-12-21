import { cache } from "react";
import { getNoteById, getNotesIndex } from "./notes";
import { notePassages } from "./note-passages";
import { noteEvents, noteTarget, type AtlasUnit } from "./atlas-navigation";

function excerpt(html: string, title: string) {
  const text = html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<h[1-4][^>]*>.*?<\/h[1-4]>/gi, " ").replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]/gu, "")
    .replace(/\s+/g, " ").trim();
  const summary = (text.startsWith(title + " ") ? text.slice(title.length) : text)
    .replace(/^[\s:·-]*(?:(?:시대 )?요약노트|핵심 요약)?\s*/, "");
  const sentence = summary.slice(0, 150).lastIndexOf("다.");
  return sentence > 28 ? summary.slice(0, sentence + 2) : summary.length > 130 ? summary.slice(0, 130) + "…" : summary;
}

export const getAtlasUnits = cache((): AtlasUnit[] => getNotesIndex().map(index => {
  const note = getNoteById(index.id);
  const { year, period, dated } = noteTarget(index.id);
  const title = index.title.replace(/\uFE0F/g,"").trim();
  return {
    id: index.id, title, sectionId: index.sectionId, period, year, dated,
    passages: notePassages(note?.content ?? "", noteEvents(index.id)),
    summary: excerpt(note?.content ?? "", title),
    keywords: note?.relatedKeywords ?? [],
  };
}));
