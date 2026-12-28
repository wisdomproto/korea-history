import type { Metadata } from "next";
import Account from "./Account";

export const metadata: Metadata = { title: "내 정보", robots: { index: false, follow: false } };
export default function AccountPage() { return <Account />; }
