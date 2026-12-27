import { archiveStem } from "./pool-stem";
import { getAllExamTypes, getSubjectById } from "./exam-types";
import { poolFor } from "./pool-notes";
import type { Entry } from "@/components/PoolDirectory";
import {commonLanguageFor,commonLanguageSources} from "./common-language";

export function directoryFor(civil: boolean) {
  const entries = new Map<string, Entry>();
  for (const e of getAllExamTypes()) {
    if ((e.category === "civil") !== civil || e.status === "coming-soon")
      continue;
    for (const r of [
      ...e.subjects.required,
      ...(e.subjects.selectable ?? []),
    ]) {
      const sub = getSubjectById(r.subjectId);
      const stem = archiveStem(
        e.slug,
        r.subjectId,
        r.stem ?? sub?.questionPool?.stem,
      );
      const pool = poolFor(stem);
      if (!sub || !stem || !pool || entries.has(stem)) continue;
      const common=civil?commonLanguageFor(stem):undefined;
      if(common){
        if(!entries.has(common))entries.set(common,{label:"공무원 공통",subject:common==="korean"?"국어":"영어",path:commonLanguageSources[common][0].base+"/notes",count:commonLanguageSources[common].reduce((sum,source)=>sum+(poolFor(source.stem)?.questions??0),0)});
        continue;
      }
      const path =
        e.routes.main +
        "/" +
        sub.slug +
        "/notes" +
        (sub.id === "korean-history" ? "?view=archive" : "");
      entries.set(stem, {
        path,
        label: e.label,
        subject: sub.label,
        count: pool.questions,
      });
    }
  }
  return [...entries.values()];
}
