import { beforeLaunch, PREVIEW } from "./launch";

// Only the server clock controls anonymous access. Never read a time from the request.
export async function notebookAccess(token?: string, now = Date.now(), request: typeof fetch = fetch) {
  if (beforeLaunch(now)) return { member: PREVIEW, status: 200 };
  return checkPremium(token, request);
}

// Both requests run as the current user, never the service role. The database
// calculates expiry using its own clock. Do not cache a result across requests.
export async function checkPremium(token?: string, request: typeof fetch = fetch) {
  if (!token) return { status: 401, member: null };
  const headers = {
    apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
  };
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const config = { headers, cache: "no-store" as const, signal: AbortSignal.timeout(8000) };
  try {
    const [auth, membership] = await Promise.all([
      request(base + "/auth/v1/user", config),
      request(base + "/rest/v1/rpc/get_membership", { ...config, method: "POST", body: "{}" }),
    ]);
    if (auth.status === 401 || auth.status === 403 || membership.status === 401) return { status: 401, member: null };
    if (!auth.ok || !membership.ok) return { status: 503, member: null };
    const user = await auth.json();
    const [row] = await membership.json();
    if (!user?.id || user.is_anonymous || row?.is_premium !== true) return { status: 403, member: null };
    return { status: 200, member: String(user.id) };
  } catch {
    return { status: 503, member: null };
  }
}
