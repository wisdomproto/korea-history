import index from "./pool-index.json";

type Meta = (typeof index)[keyof typeof index];
export function poolFor(stem?: string): Meta | undefined {
  const found = stem && (index as Record<string, Meta>)[stem];
  return found && found.cards ? found : undefined;
}

export type PoolNote = [
  body: string,
  answer: string,
  other: string,
  paper: number,
  number: number,
  picture: string,
  imageKind?: "choice" | "reference" | null,
  learningMode?: "summary" | "comparison",
];
export type PoolRef = [paper: number, number: number, mask: number];
export type PoolData = {
  stem: string;
  dates: [string, string][];
  meta: Omit<Meta, "id"> & {drills?: number;sourceText?:number};
  concepts: [string, PoolNote[], PoolRef[]][];
  unlinked: [number, number][];
  invalidQuestions?: [number, number][];
  reviewedPapers?: string[];
  sources?: {stem:string; label:string; base:string; storageId:string}[];
  paperSources?: number[];
  legacyProgress?: Record<string, [string,string][]>;
};
