import "server-only";
import { cookies } from "next/headers";
import { beforeLaunch, PREVIEW } from "./launch";
import { checkPremium as verifyMember } from "./premium-check";

export async function checkPremium(token?: string) {
  if (beforeLaunch()) return { member: PREVIEW, status: 200 };
  return verifyMember(token);
}

export const sessionCookie = "gcnote-access";
export const privateHeaders = { "Cache-Control": "private, no-store, max-age=0", Vary: "Cookie" };

export async function premiumAccess() {
  return checkPremium((await cookies()).get(sessionCookie)?.value);
}
