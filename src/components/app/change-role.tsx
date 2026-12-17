"use client";

import { useMutation } from "@tanstack/react-query";
import { ShieldMinusIcon, ShieldPlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmationDialog } from "~/components/app/confirmation-dialog";
import { PlayerRow } from "~/components/app/player-row";
import { Button } from "~/components/ui/button";
import { firstName } from "~/lib/short-names";
import { type DisplayedPlayer } from "~/server/domain/player";
import { useTRPC } from "~/trpc/react";

const ADMIN_POWERS =
  "add Guests, send Invites, edit and delete Games, and share the Leaderboard";

function roleChangeFor(player: DisplayedPlayer) {
  const name = firstName(player.name);
  if (player.role === "admin") {
    return {
      role: "member",
      Icon: ShieldMinusIcon,
      action: "Remove Admin",
      title: `Remove ${name} as Admin?`,
      description: `${name} will still record Games, but won't be able to ${ADMIN_POWERS}.`,
      successToast: `${name} is no longer an Admin`,
    } as const;
  }
  return {
    role: "admin",
    Icon: ShieldPlusIcon,
    action: "Make Admin",
    title: `Make ${name} an Admin?`,
    description: `${name} will be able to ${ADMIN_POWERS}.`,
    successToast: `${name} is now an Admin`,
  } as const;
}

export function ChangeRole({
  groupId,
  player,
}: {
  groupId: string;
  player: DisplayedPlayer;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const change = roleChangeFor(player);

  const changeRole = useMutation(
    trpc.player.changeRole.mutationOptions({
      onSuccess: () => {
        toast.success(change.successToast);
        router.refresh();
      },
      onError: () => toast.error("Couldn't change the role. Try again."),
      onSettled: () => setConfirming(false),
    }),
  );

  return (
    <>
      <Button
        variant="outline"
        className="h-11 w-full text-base"
        onClick={() => setConfirming(true)}
      >
        <change.Icon />
        {change.action}
      </Button>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={change.title}
        description={change.description}
        actionLabel={change.action}
        pendingLabel="Saving…"
        pending={changeRole.isPending}
        onConfirm={() =>
          changeRole.mutate({ groupId, playerId: player.id, role: change.role })
        }
      >
        <div className="rounded-lg border px-3 text-left">
          <PlayerRow player={player} />
        </div>
      </ConfirmationDialog>
    </>
  );
}
