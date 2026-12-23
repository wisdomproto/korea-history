import { cases as korean } from "./korean-cases";
import { cases as english } from "./english-cases";
import { cases as law } from "./law-cases";
import { cases as administration } from "./pa-cases";

export type StudyCase = {
  title: string;
  example: string;
  why: string;
  practice: [string,string,string,string][];
};

export const studyCases: Record<string,Record<string,StudyCase>> = {
  korean, english, "admin-law": law, "admin-pa": administration,
};
