import { NextResponse, type NextRequest } from "next/server";
import { checkPremium, privateHeaders, sessionCookie } from "@/lib/premium-server";
import { createQuestionLimiter, questionRoute } from "@/lib/question-traffic";

const retrySeconds = createQuestionLimiter();

// These compressed notebook datasets were served directly as public files.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const kind = questionRoute(path);
  // Preserve the separate access checks even for search crawlers and nested paths.
  if (kind) {
    const ip = process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || ""
      : "";
    const seconds = retrySeconds(ip, kind);
    if (!seconds) return NextResponse.next();
    const headers = { "Retry-After": String(seconds), "Cache-Control": "private, no-store" };
    const error = "문제 요청이 많아요. 잠시 후 다시 시도해 주세요.";
    return path.startsWith("/api/") ? NextResponse.json({ error }, { status: 429, headers })
      : new NextResponse(error, { status: 429, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });
  }
  const { member, status } = await checkPremium(request.cookies.get(sessionCookie)?.value);
  if (!member) return new NextResponse(null, { status, headers: privateHeaders });
  const response = NextResponse.next();
  response.headers.set("Cache-Control", privateHeaders["Cache-Control"]);
  response.headers.append("Vary", "Cookie");
  return response;
}

export const config = {
  matcher: [
    "/exam-pools/:path*", "/r2/civil-notes-auto/:path*", "/r2/notes/:path*", "/r2/civil-notes/:path*",
    "/exam/:paper/:number(\\d+)", "/:examSlug/:subjectSlug/exam/:paper/:number(\\d+)",
    "/api/study/questions", "/api/study/sources", "/api/national-practice/:paper/:number", "/api/pool-practice",
    "/r2/cbt/:file*", "/r2/questions/:file*",
  ],
};
