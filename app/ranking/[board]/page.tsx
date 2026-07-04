import { notFound } from "next/navigation";
import RankingView, { isRankingBoardId, rankingBoardIds } from "../RankingView";

export function generateStaticParams() {
  return rankingBoardIds.map((board) => ({ board }));
}

export default async function RankingBoardPage({ params }: { params: Promise<{ board: string }> }) {
  const { board } = await params;
  if (!isRankingBoardId(board)) notFound();

  return <RankingView boardId={board} />;
}
