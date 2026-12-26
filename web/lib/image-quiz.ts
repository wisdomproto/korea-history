import type { ImageAppearance, SourceKind } from "./source-types";

export interface ImageQuizCard {
  id: string;
  src: string;
  title: string;
  kind: SourceKind;
  caption: string;
  detail: string;
  credit: string;
  source: string;
  license: string;
  licenseUrl: string;
  noteId: string;
  appearances: ImageAppearance[];
}

export type QuizMode = "exam" | "all";
export type QuizCategory = "all" | "heritage" | "pictures";
export interface ImageQuizQuestion {
  card: ImageQuizCard;
  options: string[];
}

export function quizPool(cards: ImageQuizCard[], mode: QuizMode, category: QuizCategory) {
  return cards.filter(card => {
    const heritage = card.kind === "artifact" || card.kind === "site" || card.kind === "object";
    return (mode === "all" || card.appearances.length > 0) &&
      (category === "all" || (category === "heritage" ? heritage : !heritage));
  });
}

function shuffle<T>(items: T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createImageQuiz(pool: ImageQuizCard[], allCards: ImageQuizCard[], count: number, random = Math.random): ImageQuizQuestion[] {
  return shuffle(pool, random).slice(0, count).map(card => {
    const distinct = new Map<string, ImageQuizCard>();
    for (const other of shuffle(allCards, random)) {
      if (other.title !== card.title && other.src !== card.src && !distinct.has(other.title)) distinct.set(other.title, other);
    }
    const candidates = [...distinct.values()];
    // Similar material types make options plausible even across historical periods.
    const priority = (other: ImageQuizCard) => Number(other.kind === card.kind) * 2 +
      Number(other.caption.split("·")[0].trim() === card.caption.split("·")[0].trim());
    candidates.sort((a, b) => priority(b) - priority(a));
    return { card, options: shuffle([card.title, ...candidates.slice(0, 3).map(other => other.title)], random) };
  });
}

export function quizSourceHref(card: ImageQuizCard, questionId?: number) {
  const query = new URLSearchParams({picture: card.id});
  if (questionId) query.set("solve", String(questionId));
  return "/notes?" + query;
}
