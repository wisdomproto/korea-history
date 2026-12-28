import type { Metadata } from "next";
import Members from "./Members";

export const metadata: Metadata = { title: "회원 관리", robots: { index: false, follow: false } };

export default function Page() {
  return <Members />;
}
