// Midnight in Seoul. Server decisions never use client-supplied dates.
export const LAUNCH_AT = Date.parse("2027-01-01T00:00:00+09:00");
export const PREVIEW = "public-preview";
export function beforeLaunch(now = Date.now()) { return now < LAUNCH_AT; }
