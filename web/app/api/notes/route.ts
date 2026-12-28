import { getAllNoteIds, getNoteById } from "@/lib/notes";
import { getAllCivilNoteSlugs, getCivilTopic, getNoteTopicsIndex } from "@/lib/civil-notes";
import { courseTopic } from "@/lib/national-course";
import { premiumAccess, privateHeaders } from "@/lib/premium-server";

// Public exam pages contain only labels. Fetch the matching notes on demand.
export async function GET(req: Request) {
  const { member, status } = await premiumAccess();
  if (!member) return new Response(null, { status, headers: privateHeaders });
  const params = new URL(req.url).searchParams;
  const ids = params.getAll("id");
  const slug = params.get("slug");
  const missing = () => new Response(null, { status: 404, headers: privateHeaders });
  if (!ids.length || ids.length > 12) return missing();
  let css = "";
  let html: (string | undefined)[];
  if (slug) {
    if (!getAllCivilNoteSlugs().includes(slug)) return missing();
    const topics = new Set(getNoteTopicsIndex(slug).map(t => t.topicId));
    const course = params.get("course") === "1";
    if (course && slug === "korean") topics.add("logic");
    if (course && slug === "admin-law") topics.add("control");
    if (ids.some(id => !topics.has(id))) return missing();
    html = ids.map(id => {
      const topic = getCivilTopic(slug, id);
      if (!css && topic?.style) css = topic.style.replace(/^[\s\S]*?<style[^>]*>/, "").replace(/<\/style>[\s\S]*$/, "").replace(/\r\n/g,"\n");
      return course ? courseTopic(slug, id)?.html : topic?.html;
    });
  } else {
    const known = new Set(getAllNoteIds());
    if (ids.some(id => !known.has(id))) return missing();
    html = ids.map(id => getNoteById(id)?.content);
  }
  if (html.some(content => !content)) return missing();
  return Response.json({ html, css }, { headers: privateHeaders });
}
