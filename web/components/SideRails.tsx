"use client";

import { usePathname } from "next/navigation";
import { BookRail } from "./PdfPromo";
import styles from "./PdfPromo.module.css";

export default function SideRails() {
  const path = usePathname();
  if (/^\/(?:account|admin|auth|login|invite|terms|privacy|comics)(?:\/|$)/.test(path)) return null;
  return <aside className={`${styles.rails} ${path === "/notes/atlas" ? styles.atlas : ""}`} aria-label="한능검 PDF 광고">
    <BookRail edition="summary" />
    <BookRail edition="cram" />
  </aside>;
}
