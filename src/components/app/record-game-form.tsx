"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { BLANK_GAME, GameForm } from "~/components/app/game-form";
import { groupPath } from "~/components/app/group-tabs";
import { browserTimeZone } from "~/lib/played-on";
import { type DisplayedPlayer } from "~/server/domain/player";
import { useTRPC } from "~/trpc/react";

export function RecordGameForm({
  groupId,
  players,
  canAddGuests,
}: {
  groupId: string;
  players: DisplayedPlayer[];
  canAddGuests: boolean;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const recordGame = useMutation(
    trpc.game.record.mutationOptions({
      onSuccess: () => {
        toast.success("Game recorded");
        router.push(groupPath(groupId, "games"));
        router.refresh();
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
      title="Record Game"
      start={BLANK_GAME}
      submitLabel="Save Game"
      pending={recordGame.isPending}
      onSubmit={(draft) =>
        recordGame.mutate({ ...draft, groupId, timeZone: browserTimeZone() })
      }
    />
  );
}
