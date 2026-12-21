export const sourceKinds = {
  artifact: "유물",
  site: "유적·건축",
  record: "문헌·그림",
  archive: "역사 사진",
  note: "노트 이미지",
  object: "유물·기록",
  passage: "기출 지문",
  choice: "그림 선택지",
  paper: "문제 전체",
} as const;
export type SourceKind = keyof typeof sourceKinds;
export interface StudySource {
  key: string;
  src: string;
  kind: SourceKind;
  title: string;
  caption: string;
  noteId?: string;
  questionId?: number;
  choice?: number;
  keywords?: string;
  related?: boolean;
  matches?: number[];
  photo?: {
    detail: string;
    credit: string;
    source: string;
    license: string;
    licenseUrl: string;
  };
  units?: { id: string; title: string }[];
}

// Exam scans can contain illustrations, but are not historical sources as a whole.
export function isVisualSource(item: StudySource) {
  if (item.kind === "choice") return !item.related;
  return !isExamScan(item);
}

export function isExamScan(item: StudySource) {
  return item.kind === "passage" || item.kind === "paper";
}

export function sourceSelection(items: StudySource[], papers: boolean, includeRelated: boolean) {
  const section = items.filter(papers ? isExamScan : isVisualSource);
  const direct = section.filter(item => !item.related);
  const fallback = !papers && !direct.length && !!section.length;
  return {
    available: includeRelated || fallback ? [...direct, ...section.filter(item => item.related)] : direct,
    hasRelated: direct.length < section.length,
    fallback,
  };
}

export function examLabel(id: number) {
  return Math.floor(id / 1000) + "회 " + (id % 1000) + "번";
}
