import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  createTRPCRouter,
  memberProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { isAdminRole } from "~/server/domain/group";
import { canInviteGuest } from "~/server/domain/invite";
import { publicStatsOf } from "~/server/domain/public-stats";
import { canChangeRole } from "~/server/domain/role";
import {
  headToHeadOf,
  leaderboardOf,
  playerSummaryOf,
} from "~/server/domain/stats";

export const statsRouter = createTRPCRouter({
  leaderboard: memberProcedure.query(async ({ ctx }) => ({
    groupName: ctx.group.name,
    viewerPlayerId: ctx.player.id,
    canShare: isAdminRole(ctx.role),
    entries: await leaderboardOf(ctx.db, ctx.profiles, ctx.group),
  })),

  publicLeaderboard: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const view = await publicStatsOf(ctx.db, ctx.profiles, {
        slug: input.slug,
        userId: ctx.userId,
      });
      if (!view) throw new TRPCError({ code: "NOT_FOUND" });
      return view;
    }),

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
        canInvite: canInviteGuest(ctx.role, summary.player),
        canChangeRole: canChangeRole(ctx.role, summary.player),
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
