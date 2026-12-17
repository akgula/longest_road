import "server-only";

import {
  gamePageOrigin,
  type GamePageOrigin,
  type GamePageSearch,
} from "~/components/app/game-page-origin";
import { type GameRef, type RecordedGame } from "~/server/domain/game";
import { orNotFound } from "~/trpc/or-not-found";
import { api } from "~/trpc/server";

export interface GameRouteProps {
  params: Promise<GameRef>;
  searchParams: Promise<GamePageSearch>;
}

export interface LoadedGameRoute {
  ref: GameRef;
  game: RecordedGame;
  canCorrect: boolean;
  origin: GamePageOrigin;
}

export async function loadGameRoute({
  params,
  searchParams,
}: GameRouteProps): Promise<LoadedGameRoute> {
  const ref = await params;
  const { game, canCorrect } = await orNotFound(api.game.get(ref));
  return {
    ref,
    game,
    canCorrect,
    origin: gamePageOrigin(await searchParams),
  };
}
