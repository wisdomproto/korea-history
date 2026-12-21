import { cache } from "react";
import { getAllExams } from "./data";
import { IMJIN_GUIDES, IMJIN_NOTE } from "./imjin";
import { getNoteById, getNotesIndex } from "./notes";
import type { Exam, Question } from "./types";

export type ImjinQuestion = { exam: Exam; question: Question };

const studyExams = cache(getAllExams);
const availableIds = cache(() => new Set(studyExams().flatMap(e => e.questions.map(q => q.id))));

export const getStudyNote = cache((id: string) => {
  const note = getNoteById(id);
  if (!note) return null;
  const available = availableIds();
  return { ...note, relatedQuestionIds: note.relatedQuestionIds.filter(q => available.has(q)) };
});

export const getImjinData = cache(() => {
  const linked = new Set(getNoteById(IMJIN_NOTE)?.relatedQuestionIds);
  const available = new Set<number>();
  const practice: ImjinQuestion[] = [];
  for (const { exam, questions } of studyExams()) {
    for (const question of questions) {
      const id = exam.examNumber * 1000 + question.questionNumber;
      if (!linked.has(id) || available.has(id)) continue;
      available.add(id);
      if (IMJIN_GUIDES[id] && question.id === id) practice.push({ exam, question });
    }
  }
  return { ids: [...available], practice };
});

export const getStudyNotesIndex = cache(() => {
  const available = availableIds();
  return getNotesIndex().map(note => ({
    ...note,
    eraLabel: note.sectionId === "s1" ? "선사·고조선·삼국·남북국" : note.eraLabel,
    questionCount: getNoteById(note.id)?.relatedQuestionIds.filter(id => available.has(id)).length ?? 0,
  }));
});
