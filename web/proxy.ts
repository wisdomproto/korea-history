import { NextResponse, type NextRequest } from "next/server";
import { checkPremium, privateHeaders, sessionCookie } from "@/lib/premium-server";

// These compressed notebook datasets were served directly as public files.
export async function proxy(request: NextRequest) {
  const { member, status } = await checkPremium(request.cookies.get(sessionCookie)?.value);
  if (!member) return new NextResponse(null, { status, headers: privateHeaders });
  const response = NextResponse.next();
  response.headers.set("Cache-Control", privateHeaders["Cache-Control"]);
  response.headers.append("Vary", "Cookie");
  return response;
}

export const config = {
  matcher: ["/exam-pools/:path*", "/r2/civil-notes-auto/:path*", "/r2/notes/:path*", "/r2/civil-notes/:path*"],
};
