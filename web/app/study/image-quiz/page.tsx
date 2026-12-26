import type { Metadata } from "next";
import { getStudySources } from "@/lib/study-sources";
import { materials, type MaterialId } from "@/app/notes/imjin/materials";
import type { ImageQuizCard } from "@/lib/image-quiz";
import ImageQuiz from "./ImageQuiz";

export const metadata: Metadata = {
  title: "사료 이미지 맞히기 게임 | 한능검",
  description: "한능검에 출제된 실제 유물과 유적 사진을 보고 이름을 맞혀 보세요. 정답 해설과 실제 기출문제도 함께 복습할 수 있습니다.",
  alternates: { canonical: "/study/image-quiz" },
};

export default function ImageQuizPage() {
  const cards = getStudySources().flatMap((item): ImageQuizCard[] => {
    const object = item.kind === "object" ? materials[item.key as MaterialId] : undefined;
    const photo = item.photo ?? (object && {
      detail: object.detail + " " + object.caution,
      credit: object.collection + " · " + object.credit,
      source: object.source,
      license: object.license.label,
      licenseUrl: object.license.url,
    });
    if (!photo || !item.noteId) return [];
    return [{
      ...photo, id: item.key, src: item.src, title: item.title, kind: item.kind,
      caption: item.caption, noteId: item.noteId, appearances: item.imageAppearances ?? [],
    }];
  });
  return <ImageQuiz cards={cards}/>;
}
