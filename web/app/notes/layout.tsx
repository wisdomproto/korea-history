import { getNotesGroupedBySection } from "@/lib/notes";
import { getTopics } from "@/lib/note-lesson";
import { noteEvents } from "@/lib/atlas-navigation";
import NotesLayout from "./NotesLayout";
import { getStudyNotesIndex } from "@/lib/imjin-data";
import { pageAccess } from "@/components/PremiumPage";

export default async function Layout({ children }: { children: React.ReactNode }) {
  // The sidebar search index includes card answers. Guests get the page's
  // public outline or pass prompt without serializing the reader at all.
  const { member } = await pageAccess();
  if (!member) return children;

  const notes = getStudyNotesIndex().map(n=>({...n,
    search: [...noteEvents(n.id).map(e=>e.title),...getTopics(n.id).flatMap(t=>t.cards.map(c=>c.answer))].join(" "),
  }));
  const grouped = getNotesGroupedBySection(notes);

  return (
    /* Break out of parent max-w-3xl by using negative margins + full viewport width */
    <div className="md:relative md:left-1/2 md:-translate-x-1/2 md:w-[calc(100vw-2rem)] md:max-w-5xl md:px-4">
      <NotesLayout notes={notes} grouped={grouped}>
        {children}
      </NotesLayout>
    </div>
  );
}
