"use client";

import { useEffect, useState } from "react";
import { useAccount } from "./AuthProvider";
import Link from "next/link";
import { readStudyProgress, type StudyProgress } from "@/lib/study-progress";

export default function ResumeStudy() {
  const { user, membership, preview } = useAccount();
  const [progress, setProgress] = useState<StudyProgress | null>(null);
  useEffect(() => { setProgress(readStudyProgress()); }, []);
  if (!progress || Object.keys(progress.answers).length >= progress.session.ids.length) return null;
  if (progress.session.reviewOwner === null && (!preview || user)) return null;
  if (progress.session.reviewOwner && (user?.id !== progress.session.reviewOwner || !membership?.is_premium)) return null;
  return <Link href="/study/session?resume=1" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-800">
    <span>이어서 풀기 · {progress.session.title}<small className="block text-xs mt-1 font-medium">{Object.keys(progress.answers).length} / {progress.session.ids.length}문제 완료</small></span><span>→</span>
  </Link>;
}
