import { type PlayerPageOrigin } from "~/components/app/group-tabs";
import { PlayerPage } from "~/components/app/player-page";
import { PageColumn } from "~/components/app/page-column";
import { orNotFound } from "~/trpc/or-not-found";
import { api } from "~/trpc/server";

export default async function PlayerRoute({
  params,
  searchParams,
}: {
  params: Promise<{ groupId: string; playerId: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { groupId, playerId } = await params;
  const { from } = await searchParams;
  const origin: PlayerPageOrigin =
    from === "leaderboard" ? "leaderboard" : "players";

  const { viewerPlayerId, canInvite, canChangeRole, ...summary } =
    await orNotFound(api.stats.player({ groupId, playerId }));

  return (
    <PageColumn>
      <PlayerPage
        groupId={groupId}
        summary={summary}
        from={origin}
        viewerPlayerId={viewerPlayerId}
        canInvite={canInvite}
        canChangeRole={canChangeRole}
      />
    </PageColumn>
  );
}
