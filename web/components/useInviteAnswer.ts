"use client";

import { useAccount } from "./AuthProvider";
import { supabase } from "@/lib/supabase";

// Separate from optional aggregate statistics. Only accounts with a pending
// invitation submit choices, and only when the learner explicitly grades.
export function useInviteAnswer() {
  const { user, invite, loading } = useAccount();
  return async (id: number | string, choice: number) => {
    if (!loading && (!user || (invite && (invite.solved == null || invite.solved >= 10)))) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || (user && session.user.id !== user.id)) return;
      if (loading || !invite) {
        const { data, error } = await supabase.rpc("invite_status");
        if (error) throw error;
        if (data?.solved == null || data.solved >= 10) return;
      }
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch("/api/invite", {
          method: "POST", keepalive: true,
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
          body: JSON.stringify({ action: "answer", id, choice }),
        }).catch(() => null);
        if (response?.ok) {
          if ((await response.json()).solved === 10) window.dispatchEvent(new Event("gcnote:refresh-account"));
          return;
        }
        if (response && response.status < 500) break;
      }
    } catch { /* A failed invitation check must not block free practice. */ }
    window.dispatchEvent(new Event("gcnote:invite-answer-failed"));
  };
}
