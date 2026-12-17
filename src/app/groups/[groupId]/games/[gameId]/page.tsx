import { GamePage } from "~/components/app/game-page";
import {
  gamePageOrigin,
  type GamePageSearch,
} from "~/components/app/group-tabs";
import { orNotFound } from "~/trpc/or-not-found";
import { api } from "~/trpc/server";

export default async function GameRoute({
  params,
  searchParams,
}: {
  params: Promise<{ groupId: string; gameId: string }>;
  searchParams: Promise<GamePageSearch>;
}) {
  const { groupId, gameId } = await params;
  const { game, canCorrect } = await orNotFound(
    api.game.get({ groupId, gameId }),
  );

  return (
    <GamePage
      groupId={groupId}
      game={game}
      origin={gamePageOrigin(await searchParams)}
      canCorrect={canCorrect}
    />
  );
}
