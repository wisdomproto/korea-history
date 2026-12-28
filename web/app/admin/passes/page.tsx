import type { Metadata } from "next";
import PassAdmin from "./PassAdmin";

export const metadata: Metadata = { title: "이용권 발급 관리", robots: { index: false, follow: false } };

export default function Page() {
  return <PassAdmin />;
}
