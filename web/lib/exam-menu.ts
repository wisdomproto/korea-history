import { getAllExamTypes, getAllSubjects, type SubjectRef } from "./exam-types";

// Keep question pools, descriptions and SEO metadata out of the shared header.
const menuRef = ({subjectId,status}:SubjectRef) => ({subjectId,status});
export function examMenu() {
  return {
    examTypes: getAllExamTypes().map(({id,slug,shortLabel,icon,category,parentExamId,isContainer,routes,subjects}) => ({
      id, slug, shortLabel, icon, category, parentExamId, isContainer,
      routes: {main: routes.main},
      subjects: {
        required: subjects.required.map(menuRef),
        selectable: subjects.selectable?.map(menuRef),
      },
    })),
    subjects: getAllSubjects().map(({id,slug,label,shortLabel}) => ({id,slug,label,shortLabel})),
  };
}

export type MenuExam = ReturnType<typeof examMenu>["examTypes"][number];
export type MenuSubject = ReturnType<typeof examMenu>["subjects"][number];
