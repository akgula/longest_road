import { z } from "zod";

import { adminProcedure, createTRPCRouter } from "~/server/api/trpc";
import { createGuest, guestName } from "~/server/domain/player";

export const playerRouter = createTRPCRouter({
  createGuest: adminProcedure
    .input(z.object({ name: guestName }))
    .mutation(async ({ ctx, input }) => {
      const guest = await createGuest(ctx.db, {
        groupId: ctx.group.id,
        name: input.name,
      });
      return { id: guest.id };
    }),
});
