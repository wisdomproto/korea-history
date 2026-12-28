import { NextResponse } from "next/server";
import { privateHeaders, sessionCookie } from "@/lib/premium-server";

// Mirror only the short-lived access token for server rendering. The refresh
// token stays with the existing PKCE client. Every protected read verifies it.
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== (req.headers.get("host") || new URL(req.url).host)
      || req.headers.get("x-gcnote-session") !== "sync"
      || (req.headers.has("sec-fetch-site") && req.headers.get("sec-fetch-site") !== "same-origin")) {
    return new Response(null, { status: 403 });
  }
  const auth = req.headers.get("authorization");
  const token = auth?.match(/^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/)?.[1];
  if (auth && (!token || token.length > 3950)) return new Response(null, { status: 400 });
  const result = new NextResponse(null, { status: 204, headers: privateHeaders });
  result.cookies.set(sessionCookie, token ?? "", {
    httpOnly: true, sameSite: "lax", path: "/", secure: origin.startsWith("https://"),
    maxAge: token ? 3600 : 0,
  });
  return result;
}
