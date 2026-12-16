"use client";

import { useMutation } from "@tanstack/react-query";
import { CalendarIcon, TrophyIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { AddGuestDrawer, AddGuestRow } from "~/components/app/add-guest-drawer";
import { groupPath } from "~/components/app/group-tabs";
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
import { MAX_FINAL_SCORE, MAX_PLAYERS, MIN_PLAYERS } from "~/lib/game-rules";
import { browserTimeZone, formatPlayedOn, localIsoDate } from "~/lib/played-on";
import { membersThenGuests } from "~/lib/player-identity";
import { useToday } from "~/lib/use-today";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";
import { useTRPC } from "~/trpc/react";

const FINAL_SCORE_DIGITS = String(MAX_FINAL_SCORE).length;

function localDate(iso: string) {
  return new Date(`${iso}T00:00:00`);
}

export function RecordGameForm({
  groupId,
  players: initialPlayers,
  canAddGuests,
}: {
  groupId: string;
  players: DisplayedPlayer[];
  canAddGuests: boolean;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const today = useToday();
  const [players, setPlayers] = useState(initialPlayers);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [pickingDate, setPickingDate] = useState(false);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [winnerPlayerId, setWinnerPlayerId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [addingGuest, setAddingGuest] = useState(false);

  const playedOn = chosenDate ?? today;
  const pickedPlayers = pickedIds.flatMap((id) => {
    const player = players.find((candidate) => candidate.id === id);
    return player ? [player] : [];
  });
  const scoreTooHigh = pickedIds.some(
    (id) => Number(scores[id] ?? 0) > MAX_FINAL_SCORE,
  );
  const missing =
    pickedIds.length < MIN_PLAYERS
      ? `Pick at least ${MIN_PLAYERS} Players.`
      : winnerPlayerId === null
        ? "Tap the Winner's trophy."
        : scoreTooHigh
          ? `Final Scores go up to ${MAX_FINAL_SCORE}.`
          : null;

  const recordGame = useMutation(
    trpc.game.record.mutationOptions({
      onSuccess: () => {
        toast.success("Game recorded");
        router.push(groupPath(groupId, "games"));
      },
      onError: () => {
        toast.error("Couldn't save the Game. Try again.");
      },
    }),
  );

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
          if (missing !== null || winnerPlayerId === null) return;
          recordGame.mutate({
            groupId,
            playedOn,
            timeZone: browserTimeZone(),
            winnerPlayerId,
            players: pickedIds.map((playerId) => ({
              playerId,
              finalScore: scores[playerId] ? Number(scores[playerId]) : null,
            })),
          });
        }}
      >
        <h1 className="text-2xl font-semibold">Record Game</h1>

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
            disabled={missing !== null || recordGame.isPending}
            className="h-11 w-full text-base"
          >
            {missing ?? "Save Game"}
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
