"use client";

import { useEffect, useRef, useState } from "react";

export function useLessonDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const node = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    // On direct links the enlargement must go above the parent dialog.
    setMounted(true);
    return () => {
      node.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return { dialog, mounted };
}
