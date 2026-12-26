import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { unitComics } from "@/lib/unit-comics";
import { noteEvents } from "@/lib/atlas-navigation";
import { getStudySources } from "@/lib/study-sources";
import { ComicPopups, type ComicSource } from "./ComicPopups";
import ComicReader from "./ComicReader";

interface Props {
  params: Promise<{noteId: string}>;
}

export function generateStaticParams() {
  return Object.keys(unitComics).map(noteId => ({noteId}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {noteId} = await params;
  if (!Object.hasOwn(unitComics, noteId)) return {};
  const comic = unitComics[noteId];
  return {
    title: comic.title + " — " + comic.subtitle + " | 한국사 학습 웹툰",
    description: `귀여운 돌이와 함께 ${comic.unitTitle} 단원을 여행하고 요약노트, 역사 지도, 사료, 기출문제로 공부해 보세요.`,
    alternates: {canonical: "/comics/" + noteId},
    // Preview-only episodes remain accessible by direct address.
    robots: {index:false, follow:false},
  };
}

export default async function UnitComicPage({params}: Props) {
  const {noteId} = await params;
  if (!Object.hasOwn(unitComics, noteId)) notFound();
  const comic=unitComics[noteId];
  const episodes=Object.keys(unitComics);
  const index=episodes.indexOf(noteId);
  const ids=new Set(comic.chapters.flatMap(chapter=>chapter.panels.flatMap(panel=>panel.sources??[])));
  const sources:ComicSource[]=getStudySources(noteId).filter(item=>ids.has(item.key)).map(({key,title,src,caption,photo})=>({key,title,src,caption,photo}));
  return <ComicPopups key={noteId} noteId={noteId} unitTitle={comic.unitTitle} events={noteEvents(noteId)}><ComicReader comic={comic} sources={sources} previousEpisode={episodes[index-1]} nextEpisode={episodes[index+1]}/></ComicPopups>;
}
