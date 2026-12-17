import {
  ChevronLeftIcon,
  CrownIcon,
  PencilIcon,
  TrophyIcon,
} from "lucide-react";
import Link from "next/link";

import { DeleteGame } from "~/components/app/delete-game";
import { FullDate } from "~/components/app/full-date";
import {
  editGamePath,
  gameOriginPath,
  type GamePageOrigin,
} from "~/components/app/group-tabs";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { PlayerRow } from "~/components/app/player-row";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { type GamePlayer, type RecordedGame } from "~/server/domain/game";

function wayBack(
  openedFrom: GamePageOrigin,
  game: RecordedGame,
): { origin: GamePageOrigin; label: string } {
  if (openedFrom.from === "head-to-head") {
    return { origin: openedFrom, label: "Head-to-Head" };
  }
  if (openedFrom.from === "players") {
    const player = game.players.find(({ id }) => id === openedFrom.playerId);
    if (player) return { origin: openedFrom, label: player.name };
  }
  return { origin: { from: "games" }, label: "Games" };
}

function FinalScore({
  player,
  showScores,
}: {
  player: GamePlayer;
  showScores: boolean;
}) {
  return (
    <span className="flex items-center gap-3">
      {player.isWinner && (
        <TrophyIcon aria-label="Winner" className="size-5 text-primary" />
      )}
      {showScores && (
        <span
          className={cn(
            "w-8 text-right text-base tabular-nums",
            player.isWinner ? "font-semibold" : "text-muted-foreground",
          )}
        >
          {player.finalScore ?? "–"}
        </span>
      )}
    </span>
  );
}

export function GamePage({
  groupId,
  game,
  origin: openedFrom,
  canCorrect,
}: {
  groupId: string;
  game: RecordedGame;
  origin: GamePageOrigin;
  canCorrect: boolean;
}) {
  const winner = game.players.find((player) => player.isWinner);
  if (!winner) return null;

  const { origin, label } = wayBack(openedFrom, game);
  const originHref = gameOriginPath(groupId, origin);
  const showScores = game.players.some((player) => player.finalScore !== null);

  return (
    <div className="flex flex-col gap-6">
      <Button
        variant="ghost"
        nativeButton={false}
        className="h-11 self-start px-2 text-base text-muted-foreground"
        render={<Link href={originHref} />}
      >
        <ChevronLeftIcon />
        {label}
      </Button>
      <div className="flex flex-col items-center gap-2 text-center">
        <CrownIcon className="size-7 fill-primary/15 text-primary" />
        <PlayerAvatar
          player={winner}
          className="size-20 text-2xl ring-2 ring-primary"
        />
        <h1 className="mt-1 max-w-full text-2xl font-semibold break-words">
          {winner.name} won
        </h1>
        <FullDate playedOn={game.playedOn} className="text-muted-foreground" />
      </div>
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-medium">Players</h2>
          {showScores && (
            <span className="text-sm text-muted-foreground">Final Score</span>
          )}
        </div>
        <ul
          aria-label="Players"
          className="flex flex-col divide-y rounded-lg border"
        >
          {game.players.map((player) => (
            <li
              key={player.id}
              className={cn("flex px-3", player.isWinner && "bg-primary/5")}
            >
              <PlayerRow
                player={player}
                bold={player.isWinner}
                trailing={
                  <FinalScore player={player} showScores={showScores} />
                }
              />
            </li>
          ))}
        </ul>
      </section>
      {canCorrect && (
        <div className="flex flex-col gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            className="h-11 w-full text-base"
            render={<Link href={editGamePath(groupId, game.id, origin)} />}
          >
            <PencilIcon />
            Edit Game
          </Button>
          <DeleteGame
            groupId={groupId}
            game={game}
            afterDeleteHref={originHref}
          />
        </div>
      )}
    </div>
  );
}
