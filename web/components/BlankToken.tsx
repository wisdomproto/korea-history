import { Fragment } from "react";
import s from "./blank-challenge.module.css";

export function BlankToken({ prompt, answer, number, revealed, onReveal }: {
  prompt: string;
  answer: string;
  number: number;
  revealed: boolean;
  onReveal?: () => void;
}) {
  const parts = prompt.includes("___") ? prompt.split("___") : [prompt + " → ", ""];
  return <>{parts.map((part, i) => <Fragment key={i}>
    {i > 0 && (revealed ? <mark className={s.revealed}>{answer}</mark> : onReveal ?
      <button type="button" className={s.token} onClick={onReveal} aria-label={`${number}번 빈칸 정답 보기`}>{number}</button> :
      <span className={s.token} aria-label={`${number}번 빈칸`}>{number}</span>)}
    {part}
  </Fragment>)}</>;
}
