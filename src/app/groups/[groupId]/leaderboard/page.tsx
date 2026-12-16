import { Leaderboard } from "~/components/app/leaderboard";
import { api } from "~/trpc/server";

export default async function LeaderboardPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const { standings, viewerPlayerId } = await api.stats.leaderboard({
    groupId,
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Leaderboard</h1>
      <Leaderboard
        groupId={groupId}
        standings={standings}
        viewerPlayerId={viewerPlayerId}
      />
    </div>
  );
}
