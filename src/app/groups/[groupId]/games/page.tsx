import { DicesIcon, PlusIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "~/components/app/empty-state";
import { GameCard } from "~/components/app/game-card";
import { GameGrid } from "~/components/app/game-grid";
import { gamePath, GAMES_ORIGIN } from "~/components/app/game-page-origin";
import { groupPath, RECORD_GAME_SEGMENT } from "~/components/app/group-tabs";
import { PageColumn } from "~/components/app/page-column";
import { Button } from "~/components/ui/button";
import { api } from "~/trpc/server";

export default async function GamesPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const games = await api.game.list({ groupId });

  return (
    <PageColumn wide>
      <h1 className="text-2xl font-semibold md:sr-only">Games</h1>
      {games.length === 0 ? (
        <EmptyState
          icon={DicesIcon}
          title="No Games yet"
          action={
            <Button
              nativeButton={false}
              className="mt-2 h-11 text-base"
              render={<Link href={groupPath(groupId, RECORD_GAME_SEGMENT)} />}
            >
              <PlusIcon />
              Record Game
            </Button>
          }
        >
          Record tonight&apos;s Game and it shows up here, with every Game after
          it.
        </EmptyState>
      ) : (
        <GameGrid>
          {games.map((game) => (
            <li key={game.id}>
              <GameCard
                game={game}
                href={gamePath({ groupId, gameId: game.id }, GAMES_ORIGIN)}
              />
            </li>
          ))}
        </GameGrid>
      )}
    </PageColumn>
  );
}
