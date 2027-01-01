import fs from 'node:fs';
import { createHash } from 'node:crypto';

const corrections = JSON.parse(fs.readFileSync(new URL('../lib/diat-answer-corrections.json', import.meta.url), 'utf8'));
export const diatContextFingerprint = question => createHash('sha256')
  .update(JSON.stringify([question.text, question.images, question.choices, question.correct_answer])).digest('hex');

export function diatCorrectionFor(question) {
  const correction = corrections[question.question_id];
  if (!correction || question.correct_answer !== correction.archivedAnswer) return null;
  if (diatContextFingerprint(question) !== correction.fingerprint) return null;
  return correction;
}

export function correctDiatPapers(papers) {
  return papers.map(paper => ({
    ...paper,
    questions: paper.questions.map(question => {
      const correction = diatCorrectionFor(question);
      if (!correction) return question;
      return {
        ...question,
        correct_answer: correction.answer,
        choices: question.choices.map(choice => ({ ...choice, is_correct: choice.number === correction.answer })),
        explanation: correction.choiceReasons.map((reason, index) => '①②③④'[index] + ' ' + reason).join('\n'),
      };
    }),
  }));
}
