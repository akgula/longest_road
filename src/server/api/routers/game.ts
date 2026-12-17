import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  adminProcedure,
  createTRPCRouter,
  memberProcedure,
} from "~/server/api/trpc";
import {
  correctGame,
  deleteGame,
  findGameOf,
  listGamesOf,
  recordGame,
  recordGameInput,
} from "~/server/domain/game";
import { isAdminRole } from "~/server/domain/group";

const gameInput = z.object({ gameId: z.string().uuid() });

function throwUnlessFound(found: boolean) {
  if (!found) throw new TRPCError({ code: "NOT_FOUND" });
}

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

  get: memberProcedure.input(gameInput).query(async ({ ctx, input }) => {
    const game = await findGameOf(
      ctx.db,
      ctx.profiles,
      ctx.group,
      input.gameId,
    );
    if (!game) throw new TRPCError({ code: "NOT_FOUND" });
    return { game, canCorrect: isAdminRole(ctx.role) };
  }),

  update: adminProcedure
    .input(gameInput)
    .input(recordGameInput)
    .mutation(async ({ ctx, input }) => {
      throwUnlessFound(
        await correctGame(ctx.db, {
          groupId: ctx.group.id,
          gameId: input.gameId,
          game: input,
        }),
      );
    }),

  delete: adminProcedure.input(gameInput).mutation(async ({ ctx, input }) => {
    throwUnlessFound(
      await deleteGame(ctx.db, { groupId: ctx.group.id, gameId: input.gameId }),
    );
  }),
});
