import { CrownIcon, PencilIcon, TrophyIcon } from "lucide-react";
import Link from "next/link";

import { BackButton } from "~/components/app/back-button";
import { DeleteGame } from "~/components/app/delete-game";
import { FullDate } from "~/components/app/full-date";
import {
  editGamePath,
  GAMES_ORIGIN,
  gameOriginPath,
  type GamePageOrigin,
} from "~/components/app/game-page-origin";
import { tabLabel } from "~/components/app/group-tabs";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { PlayerRow } from "~/components/app/player-row";
import { StorylineTags } from "~/components/app/storyline-tags";
import { Button } from "~/components/ui/button";
import { standingOf } from "~/lib/game-standing";
import { cn } from "~/lib/utils";
import {
  type GamePlayer,
  type RecordedGame,
  type StoriedGame,
} from "~/server/domain/game";

interface WayBack {
  origin: GamePageOrigin;
  label: string;
}

function wayBack(origin: GamePageOrigin, game: RecordedGame): WayBack {
  if (origin.from !== "players") {
    return { origin, label: tabLabel(origin.from) };
  }
  const player = game.players.find(({ id }) => id === origin.playerId);
  return player
    ? { origin, label: player.name }
    : { origin: GAMES_ORIGIN, label: tabLabel("games") };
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
  origin,
  canCorrect,
}: {
  groupId: string;
  game: StoriedGame;
  origin: GamePageOrigin;
  canCorrect: boolean;
}) {
  const standing = standingOf(game);
  if (!standing) return null;
  const { winner } = standing;

  const back = wayBack(origin, game);
  const backHref = gameOriginPath(groupId, back.origin);
  const showScores = game.players.some((player) => player.finalScore !== null);

  return (
    <div className="flex flex-col gap-6">
      <BackButton href={backHref} label={back.label} />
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
        <StorylineTags
          storylines={game.storylines}
          size="lg"
          className="mt-2 flex-wrap justify-center gap-2"
        />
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
            render={
              <Link
                href={editGamePath({ groupId, gameId: game.id }, back.origin)}
              />
            }
          >
            <PencilIcon />
            Edit Game
          </Button>
          <DeleteGame
            groupId={groupId}
            game={game}
            afterDeleteHref={backHref}
          />
        </div>
      )}
    </div>
  );
}
