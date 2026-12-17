import { z } from "zod";

import {
  adminProcedure,
  createTRPCRouter,
  ownerProcedure,
} from "~/server/api/trpc";
import { memberRole } from "~/server/db/schema";
import { createGuest, guestName } from "~/server/domain/player";
import { changeRole } from "~/server/domain/role";

export const playerRouter = createTRPCRouter({
  createGuest: adminProcedure
    .input(z.object({ name: guestName }))
    .mutation(({ ctx, input }) =>
      createGuest(ctx.db, { groupId: ctx.group.id, name: input.name }),
    ),

  changeRole: ownerProcedure
    .input(
      z.object({
        playerId: z.string().uuid(),
        role: z.enum(memberRole.enumValues),
      }),
    )
    .mutation(({ ctx, input }) => changeRole(ctx.db, ctx.group, input)),
});
