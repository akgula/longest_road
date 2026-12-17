"use client";

import { ArrowLeftRightIcon, SwordsIcon, UsersIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";

import { AvatarStrip } from "~/components/app/avatar-strip";
import { EmptyState } from "~/components/app/empty-state";
import { FormStrip } from "~/components/app/form-strip";
import { gamePath } from "~/components/app/game-page-origin";
import { headToHeadPath } from "~/components/app/group-tabs";
import { HeadToHeadScoreboard } from "~/components/app/head-to-head-scoreboard";
import { SpotlightGameCard } from "~/components/app/spotlight-game-card";
import { Button } from "~/components/ui/button";
import {
  type HeadToHeadPicks,
  outcomeLabel,
  outcomeOfGame,
  picksOf,
  type PlayerPair,
} from "~/lib/head-to-head";
import { shortNames } from "~/lib/short-names";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";
import { type HeadToHeadRecord } from "~/server/domain/stats";

function RecentForm({
  groupId,
  record,
  pair,
  shortNameOf,
}: {
  groupId: string;
  record: HeadToHeadRecord;
  pair: PlayerPair;
  shortNameOf: (playerId: string) => string;
}) {
  const oldestFirst = [...record.sharedGames].reverse();
  const [selected, setSelected] = useState(oldestFirst.at(-1)?.id ?? null);
  const selectedGame = oldestFirst.find((game) => game.id === selected);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">Recent form</h2>
        <span className="text-xs text-muted-foreground">
          {shortNameOf(pair[0])}&apos;s side · newest →
        </span>
      </div>
      <FormStrip
        label="Recent form"
        dots={oldestFirst.map((game) => {
          const outcome = outcomeOfGame(game, pair);
          return {
            id: game.id,
            playedOn: game.playedOn,
            outcome,
            label: outcomeLabel(outcome, pair, shortNameOf),
          };
        })}
        selected={selected}
        onSelect={setSelected}
      />
      {selectedGame && (
        <SpotlightGameCard
          game={selectedGame}
          pair={pair}
          shortNameOf={shortNameOf}
          href={gamePath(
            { groupId, gameId: selectedGame.id },
            { from: "head-to-head", pair: picksOf(pair) },
          )}
        />
      )}
    </section>
  );
}

function PairResult({
  groupId,
  players,
  first,
  second,
  record,
  shortNameOf,
}: {
  groupId: string;
  players: DisplayedPlayer[];
  first: string | null;
  second: string | null;
  record: HeadToHeadRecord | null;
  shortNameOf: (playerId: string) => string;
}) {
  const firstPlayer = players.find((player) => player.id === first);
  const secondPlayer = players.find((player) => player.id === second);

  if (!firstPlayer || !secondPlayer || !record) {
    const picked = firstPlayer ?? secondPlayer;
    if (!picked) {
      return (
        <EmptyState icon={SwordsIcon} title="Pick two Players">
          See how they do when they play each other.
        </EmptyState>
      );
    }
    return (
      <EmptyState icon={SwordsIcon} title="Pick a second Player">
        See how {shortNameOf(picked.id)} does against them.
      </EmptyState>
    );
  }

  if (record.sharedGames.length === 0) {
    return (
      <EmptyState icon={UsersIcon} title="No Shared Games yet">
        {shortNameOf(firstPlayer.id)} and {shortNameOf(secondPlayer.id)}{" "}
        haven&apos;t played a Game together.
      </EmptyState>
    );
  }

  return (
    <>
      <HeadToHeadScoreboard
        first={firstPlayer}
        second={secondPlayer}
        shortNameOf={shortNameOf}
        record={record}
      />
      <RecentForm
        groupId={groupId}
        key={`${firstPlayer.id}:${secondPlayer.id}`}
        record={record}
        pair={[firstPlayer.id, secondPlayer.id]}
        shortNameOf={shortNameOf}
      />
    </>
  );
}

export function HeadToHead({
  groupId,
  players,
  first,
  second,
  record,
}: {
  groupId: string;
  players: DisplayedPlayer[];
  first: string | null;
  second: string | null;
  record: HeadToHeadRecord | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pair, showPair] = useOptimistic<HeadToHeadPicks>({ first, second });

  const names = shortNames(players.map((player) => player.name));
  const shortNamesById = new Map(
    players.map((player, index) => [player.id, names[index] ?? player.name]),
  );
  const shortNameOf = (playerId: string) =>
    shortNamesById.get(playerId) ?? playerId;

  function pick(next: HeadToHeadPicks) {
    startTransition(() => {
      showPair(next);
      router.replace(headToHeadPath(groupId, next), { scroll: false });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <AvatarStrip
          label="Player 1"
          players={players}
          shortNameOf={shortNameOf}
          picked={pair.first}
          unavailable={pair.second}
          onPick={(playerId) => pick({ ...pair, first: playerId })}
        />
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-sm font-medium text-muted-foreground">vs</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Swap Players"
            disabled={!pair.first && !pair.second}
            onClick={() => pick({ first: pair.second, second: pair.first })}
            className="size-11 text-muted-foreground"
          >
            <ArrowLeftRightIcon />
          </Button>
          <span className="h-px flex-1 bg-border" />
        </div>
        <AvatarStrip
          label="Player 2"
          players={players}
          shortNameOf={shortNameOf}
          picked={pair.second}
          unavailable={pair.first}
          onPick={(playerId) => pick({ ...pair, second: playerId })}
        />
      </div>
      <div
        className={cn(
          "flex flex-col gap-6 transition-opacity",
          isPending && "opacity-60",
        )}
      >
        <PairResult
          groupId={groupId}
          players={players}
          first={first}
          second={second}
          record={record}
          shortNameOf={shortNameOf}
        />
      </div>
    </div>
  );
}
