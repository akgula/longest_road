import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { isGuest } from "~/lib/player-identity";
import { createTRPCRouter, memberProcedure } from "~/server/api/trpc";
import { isAdminRole } from "~/server/domain/group";
import {
  headToHeadOf,
  leaderboardOf,
  playerSummaryOf,
} from "~/server/domain/stats";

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
      return {
        ...summary,
        viewerPlayerId: ctx.player.id,
        canInvite: isAdminRole(ctx.role) && isGuest(summary.player),
      };
    }),

  headToHead: memberProcedure
    .input(
      z
        .object({
          firstPlayerId: z.string().uuid(),
          secondPlayerId: z.string().uuid(),
        })
        .refine((pair) => pair.firstPlayerId !== pair.secondPlayerId, {
          message: "A Player can't face themselves.",
          path: ["secondPlayerId"],
        }),
    )
    .query(async ({ ctx, input }) => {
      const record = await headToHeadOf(ctx.db, ctx.profiles, ctx.group, [
        input.firstPlayerId,
        input.secondPlayerId,
      ]);
      if (!record) throw new TRPCError({ code: "NOT_FOUND" });
      return record;
    }),
});
