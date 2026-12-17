import { notFound } from "next/navigation";

import { EditGameForm } from "~/components/app/edit-game-form";
import {
  gamePageOrigin,
  gamePath,
  type GamePageSearch,
} from "~/components/app/group-tabs";
import { orNotFound } from "~/trpc/or-not-found";
import { api } from "~/trpc/server";

export default async function EditGameRoute({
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
  if (!canCorrect) notFound();
  const { players, canAddGuests } = await api.group.get({ groupId });

  return (
    <EditGameForm
      groupId={groupId}
      game={game}
      players={players}
      canAddGuests={canAddGuests}
      gameHref={gamePath(groupId, gameId, gamePageOrigin(await searchParams))}
    />
  );
}
