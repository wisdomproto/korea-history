// Shared by the atlas and the image reader. Keep the original lesson key for existing answers.
export type Attempt = { choice: number; submitted: boolean };
const storageKey = (id: number) => "gcnote.imjin.answer.v1:" + id;
export function readAttempt(id: number): Attempt {
  try {
    const item = JSON.parse(sessionStorage.getItem(storageKey(id)) ?? "null");
    if (Number.isInteger(item?.choice) && item.choice >= 1 && item.choice <= 5) {
      return { choice: item.choice, submitted: item.submitted === true };
    }
  } catch {}
  return { choice: 0, submitted: false };
}

export function writeAttempt(id: number, answer: Attempt) {
  try {
    if (answer.choice) sessionStorage.setItem(storageKey(id), JSON.stringify(answer));
    else sessionStorage.removeItem(storageKey(id));
    return true;
  } catch {
    return false;
  }
}
