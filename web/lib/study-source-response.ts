import { getNoteById, getNotesIndex } from "@/lib/notes";
import { getStudyPractice, getStudySources, noteImages } from "@/lib/study-sources";
import { getExamByNumber } from "@/lib/data";
import { KINGS_NOTE } from "@/lib/king-study";
import { kingQuestion } from "@/lib/king-guides";
import { getLesson, reviewedLinks } from "@/lib/note-lesson";
import { lessonLinks, withEvidence } from "@/lib/lesson-links";
import { noteEvents } from "@/lib/atlas-navigation";
import { eventLinks } from "@/lib/king-questions";
import { lessonArchive } from "@/lib/lesson-archive";
import { evidenceIds } from "@/lib/lesson-evidence";

export function studySourceResponse(req: Request) {
  const params = new URL(req.url).searchParams;
  const noteId = params.get("note") || undefined;
  const headers = { "Cache-Control": "private, no-store, max-age=0", Vary: "Cookie" };
  const missing = () => new Response(null, {status: 404, headers});
  if (noteId && !getNotesIndex().some(n => n.id === noteId)) return missing();
  if (params.has("counts")) {
    const note = noteId && getNoteById(noteId);
    if (!note) return missing();
    const links = note.id === KINGS_NOTE ? undefined : getLesson(note).links;
    return Response.json(Object.fromEntries(noteEvents(note.id).map(({id}) => [
      id, links ? lessonLinks(links, { event: id }).length : eventLinks(id).links.length,
    ])), { headers });
  }
  if (params.has("practice")) {
    if (!noteId) return missing();
    return Response.json(getStudyPractice(noteId, params.get("event") || undefined), { headers });
  }
  if (params.has("question")) {
    const id = Number(params.get("question"));
    if (!Number.isSafeInteger(id) || id < 1000) return missing();
    const round = Math.floor(id / 1000);
    const data = getExamByNumber(round) ?? (noteId && evidenceIds(noteId).includes(id)
      ? lessonArchive.find(e=>e.exam.examNumber===round) : undefined);
    const question = data?.questions.find(q => q.id === id);
    if (!data || !question) return missing();
    const group = params.get("group");
    const link = noteId && group && reviewedLinks(noteId, group, question)[0];
    const item = noteId===KINGS_NOTE ? kingQuestion(question) : link ? withEvidence(question,link) : question;
    return Response.json({ exam: data.exam, question:item }, { headers });
  }
  if (params.has("image")) {
    const note = noteId && getNoteById(noteId);
    if (!note) return missing();
    const picture = noteImages(note).find(img => img.index === Number(params.get("image")));
    const match = picture && /^data:(image\/(?:jpeg|png|gif|webp));base64,(.+)$/i.exec(picture.src);
    if (!match) return missing();
    return new Response(Buffer.from(match[2], "base64"), {
      headers: { "Content-Type": match[1], "X-Content-Type-Options": "nosniff", ...headers },
    });
  }
  const catalog = getStudySources(noteId, params.get("event") || undefined, params.get("group") || undefined);
  for (const entry of catalog) {
    if (entry.kind === "note" && entry.src.startsWith("data:"))
      entry.src = "/api/study/sources?note=" + entry.noteId + "&image=" + entry.key.split("-").pop();
  }
  return Response.json(catalog, { headers });
}
