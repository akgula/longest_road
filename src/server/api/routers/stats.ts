import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { createTRPCRouter, memberProcedure } from "~/server/api/trpc";
import { leaderboardOf, playerSummaryOf } from "~/server/domain/stats";

export const statsRouter = createTRPCRouter({
  leaderboard: memberProcedure.query(async ({ ctx }) => ({
    viewerPlayerId: ctx.player.id,
    entries: await leaderboardOf(ctx.db, ctx.profiles, ctx.group),
  })),

  player: memberProcedure
    .input(z.object({ playerId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const summary = await playerSummaryOf(
        ctx.db,
        ctx.profiles,
        ctx.group,
        input.playerId,
      );
      if (!summary) throw new TRPCError({ code: "NOT_FOUND" });
      return summary;
    }),
});
