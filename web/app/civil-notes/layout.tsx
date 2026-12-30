import PdfPromo from "@/components/PdfPromo";

export default function CivilNotesLayout({ children }: { children: React.ReactNode }) {
  return <>
    {children}
    <PdfPromo className="mt-6" />
  </>;
}
