"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { getReviewState, setReviewOwner, syncReviews } from "@/lib/wrong-answers";
import type { Exchange } from "@/lib/review-sync";
import { supabase } from "@/lib/supabase";
import { beforeLaunch, LAUNCH_AT } from "@/lib/launch";
import LoginNotice from "./LoginNotice";
import { syncServerSession } from "@/lib/session-sync";
import type { Membership, MembershipTransaction } from "@/lib/membership";

const exchange: Exchange = async (owner, after, changes) => {
  const { data, error } = await supabase.rpc("sync_wrong_answers", {
    p_owner: owner, p_after: after, p_changes: changes,
  }).abortSignal(AbortSignal.timeout(15000));
  if (error) throw error;
  return data;
};

export interface InviteStatus {
  code: string;
  pending: number;
  successes: number;
  solved: number | null;
}

interface AccountState {
  unread: number;
  preview: boolean;
  user: User | null;
  invite: InviteStatus | null;
  membership: Membership | null;
  transactions: MembershipTransaction[];
  loading: boolean;
  error: boolean;
}

const emptyState: AccountState = { unread: 0, preview: false, user: null, invite: null, membership: null, transactions: [], loading: true, error: false };
const AccountContext = createContext<AccountState>(emptyState);

export function useAccount() { return useContext(AccountContext); }

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<AccountState, "preview" | "unread">>(emptyState);
  const [badge, setBadge] = useState({ id: "", count: 0 });
  const memberId = state.user?.id;
  useEffect(() => {
    if (!memberId) return;
    let sequence = 0;
    async function refreshBadge() {
      if (document.hidden) return;
      const request = ++sequence;
      const { count, error } = await supabase.from("member_messages")
        .select("id", { count: "exact", head: true }).eq("user_id", memberId!).is("read_at", null);
      if (request === sequence && !error && count !== null) setBadge({ id: memberId!, count });
    }
    void refreshBadge();
    const timer = setInterval(refreshBadge, 60_000);
    window.addEventListener("gcnote:refresh-inbox", refreshBadge);
    document.addEventListener("visibilitychange", refreshBadge);
    return () => {
      sequence++;
      clearInterval(timer);
      window.removeEventListener("gcnote:refresh-inbox", refreshBadge);
      document.removeEventListener("visibilitychange", refreshBadge);
    };
  }, [memberId]);
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      clearTimeout(timer);
      const now = Date.now();
      setPreview(beforeLaunch(now));
      if (beforeLaunch(now)) timer = setTimeout(update, Math.min(86400000, LAUNCH_AT - now));
    }
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  useEffect(() => {
    let generation = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let active = true;
    const load = async (user: User | null, current: number) => {
      if (!user || !active || current !== generation) return;
      void syncReviews();
      const [membership, history, referral] = await Promise.all([
        supabase.rpc("get_membership").maybeSingle<Membership>(),
        supabase.from("membership_transactions").select("id,source,source_id,premium_until,created_at,purchase_months").order("created_at", { ascending: false }).returns<MembershipTransaction[]>(),
        supabase.rpc("invite_status"),
      ]);
      if (!active || current !== generation) return;
      const error = Boolean(membership.error || history.error || !membership.data);
      const invite: InviteStatus | null = typeof referral.data?.code === "string" ? referral.data : null;
      setState({ user, membership: membership.data, transactions: history.data ?? [], invite, loading: false, error });
      let delay = invite?.pending || window.location.pathname === "/account" ? 60_000 : Infinity;
      if (membership.data?.is_premium && membership.data.premium_until) {
        // Refresh when the server's rounded-up day count changes, including D-3.
        const remaining = Date.parse(membership.data.premium_until) - Date.parse(membership.data.server_now);
        const nextChange = remaining - (membership.data.remaining_days - 1) * 86_400_000;
        delay = Math.min(delay, Math.max(1000, nextChange + 1000));
      }
      if (Number.isFinite(delay)) timer = setTimeout(() => void load(user, current), delay);
    };
    let signedIn: User | null = null;
    const refresh = () => {
      if (!signedIn || document.hidden) return;
      clearTimeout(timer);
      void load(signedIn, ++generation);
    };
    const retry = () => { if (signedIn) void syncReviews(); };
    const retryTimer = setInterval(() => {
      if (!document.hidden && getReviewState().status === "error") retry();
    }, 30000);
    window.addEventListener("online", retry);
    window.addEventListener("gcnote:refresh-account", refresh);
    document.addEventListener("visibilitychange", refresh);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = ++generation;
      clearTimeout(timer);
      const user = session?.user ?? null;
      void syncServerSession(session?.access_token ?? null);
      signedIn = user;
      setReviewOwner(user?.id ?? null, exchange);
      setState(previous => user && previous.user?.id === user.id
        ? { ...previous, user }
        : { ...emptyState, user, loading: !!user });
      // Supabase auth callbacks run while the session lock is held.
      if (user) timer = setTimeout(() => void load(user, current), 0);
    });
    return () => {
      clearInterval(retryTimer); window.removeEventListener("online", retry);
      active = false; generation++; clearTimeout(timer); subscription.unsubscribe();
      window.removeEventListener("gcnote:refresh-account", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return <AccountContext.Provider value={{ ...state, preview, unread: badge.id === memberId ? badge.count : 0 }}>
    {children}
    <LoginNotice user={state.user} />
  </AccountContext.Provider>;
}
