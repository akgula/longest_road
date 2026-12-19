import { Leaderboard } from "~/components/app/leaderboard";
import { PageColumn } from "~/components/app/page-column";
import { api } from "~/trpc/server";

export default async function LeaderboardPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const board = await api.stats.leaderboard({ groupId });

  return (
    <PageColumn title="Leaderboard">
      <Leaderboard groupId={groupId} board={board} />
    </PageColumn>
  );
}
