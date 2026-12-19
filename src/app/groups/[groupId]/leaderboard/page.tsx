import { Leaderboard } from "~/components/app/leaderboard";
import { PageColumn } from "~/components/app/page-column";
import { api } from "~/trpc/server";

export default async function LeaderboardPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const { groupName, entries, viewerPlayerId, canShare } =
    await api.stats.leaderboard({ groupId });

  return (
    <PageColumn>
      <h1 className="text-2xl font-semibold md:sr-only">Leaderboard</h1>
      <Leaderboard
        groupId={groupId}
        groupName={groupName}
        entries={entries}
        viewerPlayerId={viewerPlayerId}
        canShare={canShare}
      />
    </PageColumn>
  );
}
