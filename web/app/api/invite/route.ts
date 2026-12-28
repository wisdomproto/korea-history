import { createClient } from "@supabase/supabase-js";
import { choiceCount } from "@/lib/question-validation";

const reply = (result: unknown, status = 200) => Response.json(result, {
  status, headers: { "Cache-Control": "no-store" },
});

// Supabase verifies the caller's access token and determines the account.
// Only this server can attest that a choice exists in the real question bank.
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== (req.headers.get("host") || new URL(req.url).host)
    || (req.headers.has("sec-fetch-site") && req.headers.get("sec-fetch-site") !== "same-origin")) return reply(null, 403);
  if (req.headers.get("content-type") !== "application/json" || Number(req.headers.get("content-length")) > 1024) return reply(null, 400);
  const body = await req.json().catch(() => null);
  const proof = process.env.REFERRAL_SERVER_KEY;
  if (!proof) return reply(null, 503);
  const start = body?.action === "start";
  const authorization = req.headers.get("authorization");
  if (!start && !authorization?.startsWith("Bearer ")) return reply(null, 401);
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: start ? {} : { Authorization: authorization! } },
  });
  if (start) {
    if (typeof body.code !== "string" || !/^[a-f0-9]{16}$/.test(body.code)) return reply(null, 400);
    const { data, error } = await db.rpc("start_invite", { code: body.code, proof });
    return error ? reply(null, 503) : data ? reply({ ticket: data }) : reply(null, 404);
  }
  if (body?.action !== "answer" || !Number.isInteger(body.choice) || body.choice < 1 || body.choice > 5) return reply(null, 400);
  const status = await db.rpc("invite_status");
  if (status.error) return reply(null, status.status === 401 ? 401 : 503);
  if (status.data?.solved == null) return reply(null, 403);
  if (status.data.solved === 10) return reply({ solved: 10 });
  const count = await choiceCount(body.id);
  if (count < 2 || count > 5 || body.choice > count) return reply(null, 400);
  const { data, error } = await db.rpc("record_invite_answer", { question_key: String(body.id), proof });
  return error ? reply(null, 503) : reply({ solved: data });
}
