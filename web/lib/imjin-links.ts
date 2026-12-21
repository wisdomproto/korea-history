// Used by site-wide navigation without bundling the map data and explanations.
export const IMJIN_NOTE = "s3-08";
export const IMJIN_PATH = "/notes/" + IMJIN_NOTE;
export const IMJIN_QUESTIONS = {
  imjin: 64024,
  hansan: 45024,
  "pyongyang-recovery": 51023,
  myeongnyang: 51023,
  noryang: 51023,
} as const;
export type ImjinId = keyof typeof IMJIN_QUESTIONS;

export function isImjinId(id: string | null): id is ImjinId {
  return !!id && Object.hasOwn(IMJIN_QUESTIONS, id);
}

export function imjinHref(event: string, map = false) {
  return (map ? "/notes/atlas?note=" + IMJIN_NOTE + "&event=" : IMJIN_PATH + "?event=") + encodeURIComponent(event);
}
