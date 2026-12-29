"use client";

import Link from "next/link";
import { useAccount } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import DirectoryView, { type ReadDirectory } from "./DirectoryView";
import s from "./directory.module.css";

const read: ReadDirectory = async (params, signal) =>
  supabase.rpc("member_directory", params).abortSignal(signal);

export default function Members() {
  const { user, loading } = useAccount();
  if (loading) return <p className={s.empty}>계정 확인 중…</p>;
  if (!user) return <div className={s.panel}>
    <Link className={s.empty} href="/login?next=/admin/members">운영자 계정으로 로그인</Link>
  </div>;
  return <DirectoryView key={user.id} read={read}
    home="https://korea-history-production.up.railway.app/admin/" passes="/admin/passes" />;
}
