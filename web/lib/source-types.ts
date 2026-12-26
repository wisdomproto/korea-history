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
export interface ImageAppearance {
  questionId: number;
  choice?: number;
  sameType?: boolean;
}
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
  imageAppearances?: ImageAppearance[];
  photo?: {
    detail: string;
    credit: string;
    source: string;
    license: string;
    licenseUrl: string;
  };
  units?: { id: string; title: string }[];
}

// Summary-note illustrations and full exam scans are reference material, not source-gallery photos.
export function isVisualSource(item: StudySource) {
  if (item.kind === "choice") return !item.related;
  return item.kind !== "note" && !isExamScan(item);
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

export function imageAppearanceLabel(appearance: ImageAppearance) {
  return examLabel(appearance.questionId) + " · " + (appearance.choice ? "그림 선지 " + appearance.choice : "지문 이미지");
}

export function canOpenSourceQuestion(item: StudySource, id: number) {
  return item.questionId === id || !!item.matches?.includes(id) || !!item.imageAppearances?.some(a => a.questionId === id);
}
