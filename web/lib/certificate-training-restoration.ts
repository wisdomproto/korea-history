import { createHash } from "node:crypto";
import restorations from "./certificate-training-restorations.json";
import type { CbtQuestion } from "./cbt-data";

type Restoration = {
  fingerprint: string;
  answers: number[];
  text?: string;
  choices?: Record<string, string>;
  reasons: string[];
  message: string;
  sourceUrl?: string;
};

export function restoreCertificateQuestion(stem: string, examId: string, question: CbtQuestion): CbtQuestion | undefined {
  const restoration = (restorations as Record<string, Restoration>)[stem + ":" + examId + ":" + question.number];
  if (!restoration) return;
  const images = (values: CbtQuestion["images"]) => (values ?? []).map(value => value.local_path ?? value.url);
  const fingerprint = createHash("sha256").update(JSON.stringify([
    question.text, images(question.images),
    question.choices.map(choice => [choice.number, choice.text, images(choice.images)]), question.correct_answer,
  ])).digest("hex");
  if (fingerprint !== restoration.fingerprint) return;
  return {
    ...question,
    text: restoration.text ?? question.text,
    correct_answer: restoration.answers[0],
    acceptedAnswers: restoration.answers,
    choices: question.choices.map(choice => ({
      ...choice,
      text: restoration.choices?.[String(choice.number)] ?? choice.text,
      is_correct: restoration.answers.includes(choice.number),
    })),
    answer_rate: null,
    choiceReasons: restoration.reasons,
    explanation: restoration.reasons.map((reason, index) => "①②③④⑤"[index] + " " + reason).join("\n"),
    reviewNotice: {
      message: restoration.answers.length > 1
        ? "개별 검수로 복수 정답을 인정한 학습용 문항입니다. 보기 하나를 선택하세요."
        : "개별 검수로 정정한 학습용 기출문항입니다.",
      detail: restoration.message,
      sourceUrl: restoration.sourceUrl,
    },
  };
}
