"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { GameForm } from "~/components/app/game-form";
import { browserTimeZone } from "~/lib/played-on";
import { type RecordedGame } from "~/server/domain/game";
import { type DisplayedPlayer } from "~/server/domain/player";
import { useTRPC } from "~/trpc/react";

export function EditGameForm({
  groupId,
  game,
  players,
  canAddGuests,
  gameHref,
}: {
  groupId: string;
  game: RecordedGame;
  players: DisplayedPlayer[];
  canAddGuests: boolean;
  gameHref: string;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const updateGame = useMutation(
    trpc.game.update.mutationOptions({
      onSuccess: () => {
        toast.success("Game updated");
        router.push(gameHref);
      },
      onError: () => {
        toast.error("Couldn't save the Game. Try again.");
      },
    }),
  );

  return (
    <GameForm
      groupId={groupId}
      players={players}
      canAddGuests={canAddGuests}
      title="Edit Game"
      back={{ label: "Game", href: gameHref }}
      start={{
        playedOn: game.playedOn,
        pickedIds: game.players.map((player) => player.id),
        winnerPlayerId:
          game.players.find((player) => player.isWinner)?.id ?? null,
        scores: Object.fromEntries(
          game.players.map((player) => [
            player.id,
            player.finalScore === null ? "" : String(player.finalScore),
          ]),
        ),
      }}
      submitLabel="Save changes"
      unchangedLabel="Nothing changed yet."
      pending={updateGame.isPending}
      onSubmit={(draft) =>
        updateGame.mutate({
          ...draft,
          groupId,
          gameId: game.id,
          timeZone: browserTimeZone(),
        })
      }
    />
  );
}
