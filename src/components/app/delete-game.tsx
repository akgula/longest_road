"use client";

import { useMutation } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmationDialog } from "~/components/app/confirmation-dialog";
import { MiniGameCard } from "~/components/app/mini-game-card";
import { useRefreshPinnedLeaderboard } from "~/components/app/pinned-leaderboard";
import { Button } from "~/components/ui/button";
import { type RecordedGame } from "~/server/domain/game";
import { useTRPC } from "~/trpc/react";

export function DeleteGame({
  groupId,
  game,
  afterDeleteHref,
}: {
  groupId: string;
  game: RecordedGame;
  afterDeleteHref: string;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const refreshPinnedLeaderboard = useRefreshPinnedLeaderboard();
  const [confirming, setConfirming] = useState(false);

  const deleteGame = useMutation(
    trpc.game.delete.mutationOptions({
      onSuccess: () => {
        toast.success("Game deleted");
        setConfirming(false);
        router.push(afterDeleteHref);
        refreshPinnedLeaderboard();
      },
      onError: () => {
        toast.error("Couldn't delete the Game. Try again.");
      },
    }),
  );

  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setConfirming(true)}
        className="h-11 w-full text-base text-primary hover:text-primary"
      >
        <Trash2Icon />
        Delete Game
      </Button>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete this Game?"
        description="It comes off the history, the Leaderboard and Head-to-Head for everyone in the Group. This can't be undone."
        actionLabel="Delete Game"
        pendingLabel="Deleting…"
        pending={deleteGame.isPending}
        onConfirm={() => deleteGame.mutate({ groupId, gameId: game.id })}
      >
        <MiniGameCard game={game} />
      </ConfirmationDialog>
    </>
  );
}
