import type { Metadata } from "next";
import Callback from "./Callback";

export const metadata: Metadata = { title: "로그인 확인", robots: { index: false, follow: false } };
export default function CallbackPage() { return <Callback />; }
