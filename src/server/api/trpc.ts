import { initTRPC, TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import superjson from "superjson";
import { z, ZodError } from "zod";

import { type Database } from "~/server/db/database";
import { isAdminRole, roleIn } from "~/server/domain/group";
import { RuleViolation } from "~/server/domain/rule-violation";
import { groups, players } from "~/server/db/schema";
import { type ProfileLookup } from "~/server/profiles/profile-lookup";

export interface Context {
  db: Database;
  userId: string | null;
  profiles: ProfileLookup;
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;

const ruleViolationsAsBadRequests = t.middleware(async ({ next }) => {
  const result = await next();
  if (!result.ok && result.error.cause instanceof RuleViolation) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: result.error.cause.message,
      cause: result.error.cause,
    });
  }
  return result;
});

export const publicProcedure = t.procedure.use(ruleViolationsAsBadRequests);

export const signedInProcedure = publicProcedure.use(({ ctx, next }) => {
  if (ctx.userId === null) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx: { userId: ctx.userId } });
});

export const memberProcedure = signedInProcedure
  .input(z.object({ groupId: z.string().uuid() }))
  .use(async ({ ctx, input, next }) => {
    const [membership] = await ctx.db
      .select({ player: players, group: groups })
      .from(players)
      .innerJoin(groups, eq(groups.id, players.groupId))
      .where(
        and(eq(players.groupId, input.groupId), eq(players.userId, ctx.userId)),
      );

    if (!membership?.player.role) {
      throw new TRPCError({ code: "NOT_FOUND" });
    }

    return next({
      ctx: {
        group: membership.group,
        player: membership.player,
        role: roleIn(membership.group, {
          userId: ctx.userId,
          role: membership.player.role,
        }),
      },
    });
  });

export const adminProcedure = memberProcedure.use(({ ctx, next }) => {
  if (!isAdminRole(ctx.role)) {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next();
});

export const ownerProcedure = adminProcedure.use(({ ctx, next }) => {
  if (ctx.role !== "owner") {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next();
});
