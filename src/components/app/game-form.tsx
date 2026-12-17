"use client";

import { CalendarIcon, TrophyIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AddGuestDrawer, AddGuestRow } from "~/components/app/add-guest-drawer";
import { BackButton } from "~/components/app/back-button";
import { PlayerPicker } from "~/components/app/player-picker";
import { PlayerRow } from "~/components/app/player-row";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  MAX_FINAL_SCORE,
  MAX_PLAYERS,
  MIN_PLAYERS,
  winnerHasTopScore,
} from "~/lib/game-rules";
import { formatPlayedOn, localIsoDate } from "~/lib/played-on";
import { membersThenGuests } from "~/lib/player-identity";
import { useToday } from "~/lib/use-today";
import { cn } from "~/lib/utils";
import { type RecordedGame, type RecordGameInput } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";

const FINAL_SCORE_DIGITS = String(MAX_FINAL_SCORE).length;

function localDate(iso: string) {
  return new Date(`${iso}T00:00:00`);
}

export type GameDraft = Omit<RecordGameInput, "timeZone">;

interface UnfinishedDraft extends Omit<GameDraft, "winnerPlayerId"> {
  winnerPlayerId: string | null;
}

export interface GameFormStart {
  playedOn: string | null;
  pickedIds: string[];
  winnerPlayerId: string | null;
  scores: Record<string, string>;
}

export function startOf(game: RecordedGame): GameFormStart {
  return {
    playedOn: game.playedOn,
    pickedIds: game.players.map((player) => player.id),
    winnerPlayerId: game.players.find((player) => player.isWinner)?.id ?? null,
    scores: Object.fromEntries(
      game.players.map((player) => [
        player.id,
        player.finalScore === null ? "" : String(player.finalScore),
      ]),
    ),
  };
}

export const BLANK_GAME: GameFormStart = {
  playedOn: null,
  pickedIds: [],
  winnerPlayerId: null,
  scores: {},
};

function finalScoreOf(score: string | undefined) {
  return score ? Number(score) : null;
}

function draftOf(
  { playedOn, pickedIds, winnerPlayerId, scores }: GameFormStart,
  today: string,
): UnfinishedDraft {
  return {
    playedOn: playedOn ?? today,
    winnerPlayerId,
    players: pickedIds.map((playerId) => ({
      playerId,
      finalScore: finalScoreOf(scores[playerId]),
    })),
  };
}

function sameGame(a: UnfinishedDraft, b: UnfinishedDraft) {
  const scoresOf = (draft: UnfinishedDraft) =>
    new Map(
      draft.players.map((player) => [player.playerId, player.finalScore]),
    );
  const aScores = scoresOf(a);
  const bScores = scoresOf(b);
  return (
    a.playedOn === b.playedOn &&
    a.winnerPlayerId === b.winnerPlayerId &&
    aScores.size === bScores.size &&
    [...aScores].every(
      ([playerId, score]) =>
        bScores.has(playerId) && bScores.get(playerId) === score,
    )
  );
}

export function GameForm({
  players: initialPlayers,
  canAddGuests,
  groupId,
  title,
  back,
  start,
  submitLabel,
  requireChange,
  pending,
  onSubmit,
}: {
  groupId: string;
  players: DisplayedPlayer[];
  canAddGuests: boolean;
  title: string;
  back?: { label: string; href: string };
  start: GameFormStart;
  submitLabel: string;
  requireChange?: { unchangedLabel: string };
  pending: boolean;
  onSubmit: (draft: GameDraft) => void;
}) {
  const router = useRouter();
  const today = useToday();
  const [players, setPlayers] = useState(initialPlayers);
  const [chosenDate, setChosenDate] = useState(start.playedOn);
  const [pickingDate, setPickingDate] = useState(false);
  const [pickedIds, setPickedIds] = useState(start.pickedIds);
  const [winnerPlayerId, setWinnerPlayerId] = useState(start.winnerPlayerId);
  const [scores, setScores] = useState(start.scores);
  const [addingGuest, setAddingGuest] = useState(false);

  const playedOn = chosenDate ?? today;
  const pickedPlayers = pickedIds.flatMap((id) => {
    const player = players.find((candidate) => candidate.id === id);
    return player ? [player] : [];
  });
  const scoreTooHigh = pickedIds.some(
    (id) => Number(scores[id] ?? 0) > MAX_FINAL_SCORE,
  );
  const draft = draftOf({ playedOn, pickedIds, winnerPlayerId, scores }, today);
  const unchanged =
    requireChange !== undefined && sameGame(draft, draftOf(start, today));
  const missing =
    pickedIds.length < MIN_PLAYERS
      ? `Pick at least ${MIN_PLAYERS} Players.`
      : winnerPlayerId === null
        ? "Tap the Winner's trophy."
        : scoreTooHigh
          ? `Final Scores go up to ${MAX_FINAL_SCORE}.`
          : !winnerHasTopScore(draft.players, winnerPlayerId)
            ? "The Winner needs the top Final Score."
            : unchanged
              ? requireChange.unchangedLabel
              : null;

  function toggle(playerId: string) {
    setPickedIds((current) =>
      current.includes(playerId)
        ? current.filter((id) => id !== playerId)
        : [...current, playerId],
    );
    if (winnerPlayerId === playerId) setWinnerPlayerId(null);
  }

  return (
    <>
      <form
        noValidate
        className="flex flex-col gap-8"
        onSubmit={(event) => {
          event.preventDefault();
          if (missing !== null || draft.winnerPlayerId === null) return;
          onSubmit({ ...draft, winnerPlayerId: draft.winnerPlayerId });
        }}
      >
        <div className="flex flex-col gap-2">
          {back && <BackButton href={back.href} label={back.label} />}
          <h1 className="text-2xl font-semibold">{title}</h1>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="played-on" className="text-base">
            Date
          </Label>
          <Popover open={pickingDate} onOpenChange={setPickingDate}>
            <PopoverTrigger
              render={
                <Button
                  id="played-on"
                  type="button"
                  variant="outline"
                  className="h-11 justify-start text-base font-normal"
                />
              }
            >
              <CalendarIcon className="text-muted-foreground" />
              <time dateTime={playedOn}>{formatPlayedOn(playedOn, today)}</time>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-(--anchor-width) p-0 md:w-auto"
            >
              <Calendar
                mode="single"
                required
                selected={localDate(playedOn)}
                defaultMonth={localDate(playedOn)}
                disabled={{ after: localDate(today) }}
                weekStartsOn={1}
                onSelect={(date) => {
                  setChosenDate(localIsoDate(date));
                  setPickingDate(false);
                }}
                className="[--cell-size:--spacing(11)]"
                classNames={{ root: "w-full md:w-fit" }}
              />
            </PopoverContent>
          </Popover>
        </div>

        <section className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-medium">Who played?</h2>
            <span className="text-sm text-muted-foreground tabular-nums">
              {pickedIds.length} of {MIN_PLAYERS}–{MAX_PLAYERS}
            </span>
          </div>
          <PlayerPicker
            players={players}
            selected={pickedIds}
            onToggle={toggle}
            max={MAX_PLAYERS}
            footer={
              canAddGuests ? (
                <AddGuestRow onClick={() => setAddingGuest(true)} />
              ) : undefined
            }
          />
        </section>

        {pickedPlayers.length > 0 && (
          <section className="flex flex-col gap-2">
            <div className="flex flex-col">
              <h2 className="text-base font-medium">Who won?</h2>
              <p className="text-sm text-muted-foreground">
                Tap the Winner&apos;s trophy. Final Scores are optional.
              </p>
            </div>
            <ul className="flex flex-col divide-y rounded-lg border">
              {pickedPlayers.map((player) => (
                <WinnerRow
                  key={player.id}
                  player={player}
                  isWinner={winnerPlayerId === player.id}
                  onWin={() => setWinnerPlayerId(player.id)}
                  score={scores[player.id] ?? ""}
                  onScore={(score) =>
                    setScores((current) => ({
                      ...current,
                      [player.id]: score,
                    }))
                  }
                />
              ))}
            </ul>
          </section>
        )}

        <div className="sticky bottom-[calc(3.5rem+1px+env(safe-area-inset-bottom))] -mx-4 border-t bg-background px-4 py-3 md:bottom-0">
          <Button
            type="submit"
            disabled={missing !== null || pending}
            className="h-11 w-full text-base"
          >
            {missing ?? submitLabel}
          </Button>
        </div>
      </form>

      <AddGuestDrawer
        groupId={groupId}
        open={addingGuest}
        onOpenChange={setAddingGuest}
        onAdded={(guest) => {
          setPlayers((current) => [...current, guest].sort(membersThenGuests));
          setPickedIds((current) =>
            current.length < MAX_PLAYERS ? [...current, guest.id] : current,
          );
          router.refresh();
        }}
      />
    </>
  );
}

function WinnerRow({
  player,
  isWinner,
  onWin,
  score,
  onScore,
}: {
  player: DisplayedPlayer;
  isWinner: boolean;
  onWin: () => void;
  score: string;
  onScore: (score: string) => void;
}) {
  return (
    <li
      className={cn("flex items-center gap-2 px-2", isWinner && "bg-primary/5")}
    >
      <Button
        type="button"
        variant="ghost"
        role="radio"
        aria-checked={isWinner}
        aria-label={`${player.name} won`}
        onClick={onWin}
        className={cn(
          "size-11 shrink-0 [&_svg:not([class*='size-'])]:size-6",
          isWinner ? "text-primary" : "text-muted-foreground/40",
        )}
      >
        <TrophyIcon strokeWidth={isWinner ? 2.5 : 2} />
      </Button>
      <button
        type="button"
        tabIndex={-1}
        onClick={onWin}
        className="flex min-w-0 flex-1 text-left"
      >
        <PlayerRow player={player} bold={isWinner} />
      </button>
      <Input
        aria-label={`${player.name}'s Final Score`}
        inputMode="numeric"
        pattern="[0-9]*"
        placeholder="–"
        maxLength={FINAL_SCORE_DIGITS}
        value={score}
        onChange={(event) => onScore(event.target.value.replace(/\D/g, ""))}
        className="h-11 w-16 shrink-0 text-center text-base tabular-nums"
      />
    </li>
  );
}
