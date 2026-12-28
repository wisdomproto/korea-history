import { bannerAdminError } from "@/lib/banner-admin";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  return bannerAdminError(body?.adminPassword)
    ?? new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
}
