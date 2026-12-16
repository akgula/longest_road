import { createTRPCRouter, memberProcedure } from "~/server/api/trpc";
import { recordGameInput, listGamesOf, recordGame } from "~/server/domain/game";

export const gameRouter = createTRPCRouter({
  record: memberProcedure
    .input(recordGameInput)
    .mutation(async ({ ctx, input }) => {
      const recorded = await recordGame(ctx.db, {
        groupId: ctx.group.id,
        recordedByUserId: ctx.userId,
        game: input,
      });
      return { id: recorded.id };
    }),

  list: memberProcedure.query(({ ctx }) =>
    listGamesOf(ctx.db, ctx.profiles, ctx.group),
  ),
});
