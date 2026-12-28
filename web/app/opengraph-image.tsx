import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "nodejs";
export const alt = "기출노트 | 한능검부터 공무원까지 기출로 시작하세요";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const image = await readFile(join(process.cwd(), "public", "brand", "share.png"));
  return new Response(new Uint8Array(image), { headers: { "Content-Type": contentType } });
}
