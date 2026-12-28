import "server-only";
import { timingSafeEqual } from "node:crypto";

// The public banner feed stays readable. Every write verifies the configured
// administrator password independently of the editor's UI state.
export function bannerAdminError(password: unknown): Response | null {
  const expected = process.env.ADMIN_PASSWORD;
  const headers = { "Cache-Control": "private, no-store" };
  if (!expected?.trim()) {
    return Response.json({ error: "배너 관리자 비밀번호가 설정되지 않았습니다." }, { status: 503, headers });
  }
  const supplied = Buffer.from(typeof password === "string" ? password : "");
  const secret = Buffer.from(expected);
  if (supplied.length !== secret.length || !timingSafeEqual(supplied, secret)) {
    return Response.json({ error: "관리자 비밀번호를 확인해 주세요." }, { status: 403, headers });
  }
  return null;
}
