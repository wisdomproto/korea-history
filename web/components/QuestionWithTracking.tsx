"use client";

import { Question, Exam } from "@/lib/types";
import { handleAnswerResult } from "@/lib/wrong-answers";
import { useCurrentExamSlug, useCurrentSubjectSlug } from "@/lib/exam-context";
import { markAnswered } from "./QuestionNav";
import { recordRoundAnswer } from "@/lib/exam-history";
import QuestionCard, { type RelatedNoteLink } from "./QuestionCard";

interface YouTubeData {
  videoId: string;
  startSeconds: number;
  channelName: string;
}

interface Props {
  question: Question;
  exam: Exam;
  youtube?: YouTubeData | null;
  relatedNotes?: RelatedNoteLink[];
  /** Called once the user reveals the answer (any choice). Used by side panels to show post-answer content. */
  onAnswered?: () => void;
  /** Hide the in-card related notes link list (parent uses a drawer/panel instead) */
  hideRelatedNotes?: boolean;
  /** Hide the in-card YouTube embed (parent renders it elsewhere, e.g. page bottom) */
  hideYouTubeInCard?: boolean;
  embedded?: boolean;
  nextAction?: {href:string;label:string};
}

/**
 * Wraps QuestionCard and auto-saves wrong answers to localStorage.
 * Also marks the question as answered for the nav dot coloring.
 */
export function useAnswerTracking(question: Question, exam: Exam, onAnswered?: () => void) {
  const examSlug = useCurrentExamSlug();
  const subjectSlug = useCurrentSubjectSlug();
  return (selectedAnswer: number, isCorrect: boolean) => {
    // Save wrong answer / auto-resolve (per-(exam,subject) scoped)
    handleAnswerResult(
      question.id,
      exam.id,
      exam.examNumber,
      question.questionNumber,
      selectedAnswer,
      question.correctAnswer,
      isCorrect,
      question.content,
      question.era,
      question.category,
      question.points,
      examSlug,
      subjectSlug,
      question.statsKey?.startsWith("cbt:") ? question.statsKey.split(":").at(-2) : undefined,
      question.acceptedAnswers
    );

    // Mark answered for nav dot
    const roundScope = question.statsKey?.startsWith("cbt:")
      ? question.statsKey.slice(0, question.statsKey.lastIndexOf(":")) : exam.examNumber;
    markAnswered(roundScope, question.questionNumber);
    if (question.statsKey?.startsWith("cbt:")) {
      const paperId=question.statsKey.split(":").at(-2);
      if (paperId) recordRoundAnswer(examSlug,subjectSlug,paperId,exam,question.questionNumber,isCorrect);
    }

    // Notify QuestionNav to re-render
    window.dispatchEvent(new Event("answer-revealed"));

    // Notify parent (e.g. side panel)
    onAnswered?.();
  };
}

export default function QuestionWithTracking({ question, exam, youtube, relatedNotes, onAnswered, hideRelatedNotes, hideYouTubeInCard, embedded, nextAction }: Props) {
  const handleSubmit = useAnswerTracking(question, exam, onAnswered);
  // Older single questions have no /exam/[number] route. Preserve the
  // embedded attempt without adding a broken link to the wrong-answer list.
  if (question.archiveSource) return <QuestionCard question={question} examNumber={exam.examNumber} embedded hideRelatedNotes hideYouTubeInCard onAnswerSubmit={onAnswered} />;
  return <QuestionCard question={question} examNumber={exam.examNumber} onAnswerSubmit={handleSubmit} onRestore={onAnswered} youtube={youtube} relatedNotes={relatedNotes} hideRelatedNotes={hideRelatedNotes} hideYouTubeInCard={hideYouTubeInCard} embedded={embedded} nextAction={nextAction} />;
}
