import { pdfDownloadPage } from "@/lib/pdf-download-page";

export const dynamic = "force-dynamic";

export function GET() {
  return pdfDownloadPage("trial");
}
