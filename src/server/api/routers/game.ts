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
  findStoriedGameOf,
  type GameRef,
  listStoriedGamesOf,
  recordGame,
  recordGameInput,
} from "~/server/domain/game";
import { isAdminRole } from "~/server/domain/group";

const gameInput = z.object({ gameId: z.string().uuid() });

function gameRefOf(
  ctx: { group: { id: string } },
  input: z.infer<typeof gameInput>,
): GameRef {
  return { groupId: ctx.group.id, gameId: input.gameId };
}

function throwUnlessFound<T>(found: T | null | false): T {
  if (found === null || found === false) {
    throw new TRPCError({ code: "NOT_FOUND" });
  }
  return found;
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
    listStoriedGamesOf(ctx.db, ctx.profiles, ctx.group),
  ),

  get: memberProcedure.input(gameInput).query(async ({ ctx, input }) => {
    const game = throwUnlessFound(
      await findStoriedGameOf(ctx.db, ctx.profiles, ctx.group, input.gameId),
    );
    return { game, canCorrect: isAdminRole(ctx.role) };
  }),

  update: adminProcedure
    .input(gameInput)
    .input(recordGameInput)
    .mutation(async ({ ctx, input }) => {
      throwUnlessFound(
        await correctGame(ctx.db, {
          ...gameRefOf(ctx, input),
          game: input,
        }),
      );
    }),

  delete: adminProcedure.input(gameInput).mutation(async ({ ctx, input }) => {
    throwUnlessFound(await deleteGame(ctx.db, gameRefOf(ctx, input)));
  }),
});
