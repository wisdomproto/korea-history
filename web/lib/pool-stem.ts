// Preserve the usual 한능검 landing. The archive explicitly selects the older CBT dataset.
export function archiveStem(slug: string, subjectId: string, stem?: string) {
  if (
    !stem &&
    subjectId === "korean-history" &&
    ["9급-국가직", "9급-지방직"].includes(slug)
  )
    return slug + "-공무원-한국사";
  return stem;
}
