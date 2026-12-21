"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { atlasChapterHref } from "@/lib/atlas-navigation";

// Old bookmarks use /notes/{id}?view=map. Replace that entry so Back never
// sends the reader through the same map twice.
export function useLessonMap(id: string, legacy: boolean, current?: string) {
  const router = useRouter();
  const open = useCallback((event?: string, replace = false) => {
    const href = atlasChapterHref(id, new URLSearchParams(window.location.search), event);
    if (replace) router.replace(href);
    else router.push(href);
  }, [id, router]);
  useEffect(() => {
    if (legacy) open(current, true);
  }, [legacy, current, open]);
  return open;
}
