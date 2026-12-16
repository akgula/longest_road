import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { createTRPCRouter, memberProcedure } from "~/server/api/trpc";
import { listGamesOf } from "~/server/domain/game";
import { listPlayersOf } from "~/server/domain/player";
import {
  leaderboardOf,
  playerStatsOf,
  type PlayerSummary,
} from "~/server/domain/stats";

export const statsRouter = createTRPCRouter({
  leaderboard: memberProcedure.query(async ({ ctx }) => ({
    viewerPlayerId: ctx.player.id,
    standings: await leaderboardOf(ctx.db, ctx.profiles, ctx.group),
  })),

  player: memberProcedure
    .input(z.object({ playerId: z.string().uuid() }))
    .query(async ({ ctx, input }): Promise<PlayerSummary> => {
      const player = (
        await listPlayersOf(ctx.db, ctx.profiles, ctx.group)
      ).find((candidate) => candidate.id === input.playerId);
      if (!player) throw new TRPCError({ code: "NOT_FOUND" });

      return {
        player,
        ...(await playerStatsOf(ctx.db, ctx.group.id, player.id)),
        victories: await listGamesOf(ctx.db, ctx.profiles, ctx.group, {
          wonBy: player.id,
        }),
      };
    }),
});
