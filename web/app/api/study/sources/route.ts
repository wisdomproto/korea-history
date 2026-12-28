import { studySourceResponse } from "@/lib/study-source-response";
import { premiumAccess, privateHeaders } from "@/lib/premium-server";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const noteId = params.get("note") || undefined;
  const headers = privateHeaders;
  // Plain archived questions remain free. Lesson images and linked study guides require a pass.
  if (!params.has("question") || noteId || params.has("practice") || params.has("counts")) {
    const { member, status } = await premiumAccess();
    if (!member) return new Response(null, { status, headers });
  }
  return studySourceResponse(req);
}
