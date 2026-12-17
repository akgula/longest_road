import { notFound } from "next/navigation";

import { EditGameForm } from "~/components/app/edit-game-form";
import { gamePath } from "~/components/app/game-page-origin";
import { api } from "~/trpc/server";

import {
  type GameRouteProps,
  loadGameRoute,
} from "~/app/groups/[groupId]/games/[gameId]/game-route";

export default async function EditGameRoute(props: GameRouteProps) {
  const { ref, game, canCorrect, origin } = await loadGameRoute(props);
  if (!canCorrect) notFound();
  const { players, canAddGuests } = await api.group.get({
    groupId: ref.groupId,
  });

  return (
    <EditGameForm
      groupId={ref.groupId}
      game={game}
      players={players}
      canAddGuests={canAddGuests}
      gameHref={gamePath(ref, origin)}
    />
  );
}
