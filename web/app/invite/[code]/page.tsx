import type { Metadata } from "next";
import LoginForm from "../../login/LoginForm";

export const metadata: Metadata = {
  title: "친구 초대 · 7일 무료체험",
  robots: { index: false, follow: false },
};

export default async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <LoginForm next="/account#invite" invite={code} />;
}
