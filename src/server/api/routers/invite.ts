import { z } from "zod";

import {
  adminProcedure,
  createTRPCRouter,
  publicProcedure,
  signedInProcedure,
} from "~/server/api/trpc";
import {
  acceptInvite,
  inviteLinkFor,
  lookUpInvite,
  renewInviteLink,
  shortProfileNameOf,
} from "~/server/domain/invite";

const token = z.string();

const guestInviteProcedure = adminProcedure.input(
  z.object({ playerId: z.string().uuid() }),
);

function guestInviteLink(makeLink: typeof inviteLinkFor) {
  return guestInviteProcedure.mutation(async ({ ctx, input }) => ({
    ...(await makeLink(ctx.db, {
      groupId: ctx.group.id,
      playerId: input.playerId,
      createdByUserId: ctx.userId,
    })),
    groupName: ctx.group.name,
    invitedBy: await shortProfileNameOf(ctx.profiles, ctx.userId),
  }));
}

export const inviteRouter = createTRPCRouter({
  linkFor: guestInviteLink(inviteLinkFor),
  renew: guestInviteLink(renewInviteLink),

  lookup: publicProcedure.input(z.object({ token })).query(({ ctx, input }) =>
    lookUpInvite(ctx.db, ctx.profiles, {
      token: input.token,
      userId: ctx.userId,
    }),
  ),

  accept: signedInProcedure
    .input(z.object({ token }))
    .mutation(({ ctx, input }) =>
      acceptInvite(ctx.db, ctx.profiles, {
        token: input.token,
        userId: ctx.userId,
      }),
    ),
});
