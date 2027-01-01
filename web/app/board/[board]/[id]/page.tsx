import PostDetail from "./PostDetail";

interface Props {
  params: Promise<{ board: string; id: string }>;
  searchParams: Promise<{return?:string}>;
}

export default async function PostPage({ params, searchParams }: Props) {
  const { board, id } = await params;
  const returnTo=(await searchParams).return;
  const listHref=typeof returnTo==="string"&&returnTo.startsWith("/board?")?returnTo:`/board?tab=${board}`;
  return <PostDetail board={board} id={id} listHref={listHref} />;
}
