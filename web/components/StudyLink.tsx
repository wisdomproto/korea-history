"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ComponentProps } from "react";
import { atlasHref, backToNote, LAST_ATLAS, noteTarget, sectionAtlasHref } from "@/lib/atlas-navigation";

type Props = ComponentProps<typeof Link> & { eventId?: string };
const noteId = (path: string) => /^\/notes\/(s\d-\d+)$/.exec(path)?.[1];

function ResolvedLink({ href, eventId, ...props }: Props) {
  const path = usePathname();
  const params = useSearchParams();
  const [last, setLast] = useState("");
  const id = noteId(path);
  useEffect(() => {
    if (path !== "/notes" && path !== "/notes/atlas" && !id) return;
    try {
      if (id) sessionStorage.setItem(LAST_ATLAS, atlasHref(id, params));
      if (path === "/notes") {
        const saved = sessionStorage.getItem(LAST_ATLAS);
        setLast(saved?.startsWith("/notes/atlas?") ? saved : "");
      }
    } catch {}
  }, [path, id, params]);
  if (href === "/notes/atlas") {
    if (id) href = atlasHref(id, params, eventId);
    else if (path === "/notes") {
      if (eventId) href = "/notes/atlas?event=" + encodeURIComponent(eventId);
      else if (params.get("section")) href = sectionAtlasHref(params.get("section")!);
      else if (last && !params.get("q")) href = last;
    }
    else if (path === "/notes/atlas" && (params.has("note") || params.has("event"))) href = path + "?" + params;
  } else if (href === "/notes" && path === "/notes/atlas") {
    href = backToNote(params);
  }
  const active = id && eventId && noteTarget(id, params.get("event")).event?.id === eventId;
  return <Link {...props} aria-current={active ? "true" : props["aria-current"]} href={href} prefetch={false} />;
}

export default function StudyLink({ eventId, ...props }: Props) {
  const path = usePathname();
  if (!path.startsWith("/notes") || (props.href !== "/notes" && props.href !== "/notes/atlas")) return <Link {...props} />;
  return <Suspense fallback={<Link {...props} prefetch={false} />}>
    <ResolvedLink {...props} eventId={eventId} />
  </Suspense>;
}
