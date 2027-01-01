import type { Metadata } from "next";
import Account from "./Account";
import { safeReturnPath } from "@/lib/membership";

export const metadata: Metadata = { title: "내 계정 · 이용권", robots: { index: false, follow: false } };
export default async function AccountPage({searchParams}:{searchParams:Promise<{next?:string}>}) {
  const next=(await searchParams).next;
  const destination=typeof next==="string"?safeReturnPath(next):undefined;
  return <Account continueHref={destination&&!destination.startsWith("/account")?destination:undefined}/>;
}
