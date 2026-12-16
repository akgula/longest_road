import { TRPCError } from "@trpc/server";
import { notFound } from "next/navigation";

import { type PlayerPageOrigin } from "~/components/app/group-tabs";
import { PlayerPage } from "~/components/app/player-page";
import { api } from "~/trpc/server";

async function summaryOf(groupId: string, playerId: string) {
  try {
    return await api.stats.player({ groupId, playerId });
  } catch (error) {
    if (
      error instanceof TRPCError &&
      (error.code === "NOT_FOUND" || error.code === "BAD_REQUEST")
    ) {
      notFound();
    }
    throw error;
  }
}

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

  const { viewerPlayerId, canInvite, ...summary } = await summaryOf(
    groupId,
    playerId,
  );

  return (
    <PlayerPage
      groupId={groupId}
      summary={summary}
      from={origin}
      viewerPlayerId={viewerPlayerId}
      canInvite={canInvite}
    />
  );
}
