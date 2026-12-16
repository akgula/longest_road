"use client";

import { useMutation } from "@tanstack/react-query";
import { RefreshCwIcon, UserPlusIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CopyLink } from "~/components/app/copy-link";
import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { countOfGames, invitePath } from "~/lib/invite";
import { type DisplayedPlayer } from "~/server/domain/player";
import { useTRPC } from "~/trpc/react";

export function InviteGuest({
  groupId,
  guest,
  games,
}: {
  groupId: string;
  guest: DisplayedPlayer;
  games: number;
}) {
  const [open, setOpen] = useState(false);
  const trpc = useTRPC();
  const linkFor = useMutation(trpc.invite.linkFor.mutationOptions());
  const renew = useMutation(
    trpc.invite.renew.mutationOptions({
      onSuccess: () =>
        toast.success("New link made. The old one no longer works."),
    }),
  );
  const guestInput = { groupId, playerId: guest.id };
  const invite = renew.data ?? linkFor.data;

  return (
    <>
      <Button
        variant="outline"
        className="h-11 w-full text-base"
        onClick={() => {
          setOpen(true);
          renew.reset();
          linkFor.mutate(guestInput);
        }}
      >
        <UserPlusIcon />
        Invite {guest.name}
      </Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <div className="mx-auto flex w-full max-w-md flex-col pb-[env(safe-area-inset-bottom)]">
            <DrawerHeader>
              <DrawerTitle className="text-lg">Invite {guest.name}</DrawerTitle>
              <DrawerDescription>
                Send this link to {guest.name}. When they open it and sign in,{" "}
                {guest.name}&apos;s {countOfGames(games)} become theirs and they
                show up with their own name and picture.
              </DrawerDescription>
            </DrawerHeader>
            <div className="px-4">
              {invite ? (
                <CopyLink
                  link={`${window.location.origin}${invitePath(invite.token)}`}
                  copiedMessage="Invite link copied"
                  share={{
                    title: `Join ${invite.groupName}`,
                    text: `${invite.invitedBy} invited you to join ${invite.groupName} on Longest Road as ${guest.name}.`,
                  }}
                />
              ) : (
                <p className="flex h-11 items-center text-sm text-muted-foreground">
                  {linkFor.isError
                    ? "Couldn't make the link. Close this and try again."
                    : "Making the link…"}
                </p>
              )}
            </div>
            <DrawerFooter className="items-center">
              <p className="text-xs text-muted-foreground">
                The link works once, for {guest.name} only.
              </p>
              <Button
                variant="ghost"
                className="h-11 text-base"
                disabled={!invite || renew.isPending}
                onClick={() => renew.mutate(guestInput)}
              >
                <RefreshCwIcon />
                Make a new link
              </Button>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
