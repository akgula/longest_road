import { GamePage } from "~/components/app/game-page";
import { PageColumn } from "~/components/app/page-column";

import {
  type GameRouteProps,
  loadGameRoute,
} from "~/app/groups/[groupId]/games/[gameId]/game-route";

export default async function GameRoute(props: GameRouteProps) {
  const { ref, game, canCorrect, origin } = await loadGameRoute(props);

  return (
    <PageColumn>
      <GamePage
        groupId={ref.groupId}
        game={game}
        origin={origin}
        canCorrect={canCorrect}
      />
    </PageColumn>
  );
}
