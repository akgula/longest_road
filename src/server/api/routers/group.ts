import { z } from "zod";

import {
  createTRPCRouter,
  memberProcedure,
  signedInProcedure,
} from "~/server/api/trpc";
import { createGroup, groupName, listGroupsOf } from "~/server/domain/group";
import { listPlayersOf } from "~/server/domain/player";

export const groupRouter = createTRPCRouter({
  create: signedInProcedure
    .input(z.object({ name: groupName }))
    .mutation(async ({ ctx, input }) => {
      const group = await createGroup(ctx.db, {
        name: input.name,
        ownerUserId: ctx.userId,
      });
      return { id: group.id };
    }),

  listMine: signedInProcedure.query(({ ctx }) =>
    listGroupsOf(ctx.db, ctx.userId),
  ),

  get: memberProcedure.query(async ({ ctx }) => ({
    id: ctx.group.id,
    name: ctx.group.name,
    isOwner: ctx.role === "owner",
    players: await listPlayersOf(ctx.db, ctx.profiles, ctx.group),
  })),
});
