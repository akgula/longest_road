import { z } from "zod";

import {
  adminProcedure,
  createTRPCRouter,
  memberProcedure,
  signedInProcedure,
} from "~/server/api/trpc";
import {
  createGroup,
  groupName,
  isAdminRole,
  listGroupsOf,
  renameGroup,
} from "~/server/domain/group";
import { landingGroupOf, recordVisit } from "~/server/domain/landing";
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

  land: signedInProcedure.mutation(async ({ ctx }) => ({
    groupId: await landingGroupOf(ctx.db, ctx.userId),
  })),

  visit: memberProcedure.mutation(async ({ ctx }) => {
    await recordVisit(ctx.db, { userId: ctx.userId, groupId: ctx.group.id });
  }),

  rename: adminProcedure
    .input(z.object({ name: groupName }))
    .mutation(async ({ ctx, input }) => {
      await renameGroup(ctx.db, { groupId: ctx.group.id, name: input.name });
    }),

  publicLink: adminProcedure.query(({ ctx }) => ({
    slug: ctx.group.publicSlug,
  })),

  listMine: signedInProcedure.query(({ ctx }) =>
    listGroupsOf(ctx.db, ctx.userId),
  ),

  get: memberProcedure.query(async ({ ctx }) => ({
    id: ctx.group.id,
    name: ctx.group.name,
    isOwner: ctx.role === "owner",
    canRename: isAdminRole(ctx.role),
    canAddGuests: isAdminRole(ctx.role),
    viewerPlayerId: ctx.player.id,
    players: await listPlayersOf(ctx.db, ctx.profiles, ctx.group),
  })),
});
