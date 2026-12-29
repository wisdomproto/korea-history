"use client";

import { useEffect, useRef } from "react";
import { useAccount } from "./AuthProvider";
import { supabase } from "@/lib/supabase";

// Count actions only. No question, answer, note ID or route leaves the page.
function record(owner: string, kind: "grade" | "note") {
  void Promise.resolve(supabase.rpc("record_study", { owner_id: owner, kind })).catch(() => {});
}

export function useGradeActivity() {
  const { user } = useAccount();
  return () => { if (user) record(user.id, "grade"); };
}

export function NoteActivity() {
  const { user } = useAccount();
  const seen = useRef<string | null>(null);
  useEffect(() => {
    if (!user || seen.current === user.id) return;
    seen.current = user.id;
    record(user.id, "note");
  }, [user]);
  return null;
}
