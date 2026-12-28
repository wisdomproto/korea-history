import "server-only";
import { cookies } from "next/headers";
import { notebookAccess } from "./premium-check";

export function checkPremium(token?: string) {
  return notebookAccess(token);
}

export const sessionCookie = "gcnote-access";
export const privateHeaders = { "Cache-Control": "private, no-store, max-age=0", Vary: "Cookie" };

export async function premiumAccess() {
  return checkPremium((await cookies()).get(sessionCookie)?.value);
}
