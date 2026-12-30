import { linkRequired, verifiedDownload } from "@/lib/pdf-download-page";

export const dynamic = "force-dynamic";

export function GET() {
  return linkRequired();
}

export function POST(request: Request) {
  return verifiedDownload(request, "download");
}
