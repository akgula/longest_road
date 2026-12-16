import { gameRouter } from "~/server/api/routers/game";
import { groupRouter } from "~/server/api/routers/group";
import { inviteRouter } from "~/server/api/routers/invite";
import { playerRouter } from "~/server/api/routers/player";
import { statsRouter } from "~/server/api/routers/stats";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

export const appRouter = createTRPCRouter({
  game: gameRouter,
  group: groupRouter,
  invite: inviteRouter,
  player: playerRouter,
  stats: statsRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
