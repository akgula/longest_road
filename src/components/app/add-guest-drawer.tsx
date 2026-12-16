"use client";

import { useMutation } from "@tanstack/react-query";
import { UserPlusIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { GUEST_NAME_MAX_LENGTH } from "~/lib/player-rules";
import { type DisplayedPlayer } from "~/server/domain/player";
import { useTRPC } from "~/trpc/react";

export function AddGuestDrawer({
  groupId,
  open,
  onOpenChange,
  onAdded,
}: {
  groupId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded: (guest: DisplayedPlayer) => void;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        {open && (
          <AddGuestForm
            groupId={groupId}
            onAdded={(guest) => {
              onOpenChange(false);
              toast.success(`${guest.name} added`);
              onAdded(guest);
            }}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}

function AddGuestForm({
  groupId,
  onAdded,
}: {
  groupId: string;
  onAdded: (guest: DisplayedPlayer) => void;
}) {
  const [name, setName] = useState("");
  const [showEmptyError, setShowEmptyError] = useState(false);
  const trpc = useTRPC();
  const createGuest = useMutation(trpc.player.createGuest.mutationOptions());
  const failed = createGuest.isError;

  return (
    <form
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-4 pb-[env(safe-area-inset-bottom)]"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const trimmed = name.trim();
        if (trimmed === "") {
          setShowEmptyError(true);
          return;
        }
        createGuest.mutate({ groupId, name: trimmed }, { onSuccess: onAdded });
      }}
    >
      <DrawerHeader>
        <DrawerTitle className="text-lg">Add Guest</DrawerTitle>
        <DrawerDescription>
          A friend without an account. You can invite them later.
        </DrawerDescription>
      </DrawerHeader>
      <div className="flex flex-col gap-2 px-4">
        <Label htmlFor="guest-name">Name</Label>
        <Input
          id="guest-name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setShowEmptyError(false);
            createGuest.reset();
          }}
          maxLength={GUEST_NAME_MAX_LENGTH}
          autoComplete="off"
          autoFocus
          aria-invalid={showEmptyError || undefined}
          aria-describedby={
            showEmptyError || failed ? "guest-name-error" : undefined
          }
          className="h-11 text-base"
        />
        {(showEmptyError || failed) && (
          <p id="guest-name-error" className="text-sm text-destructive">
            {showEmptyError
              ? "Give the Guest a name."
              : "Couldn't add the Guest. Try again."}
          </p>
        )}
      </div>
      <DrawerFooter>
        <Button
          type="submit"
          className="h-11 text-base"
          disabled={createGuest.isPending}
        >
          Add Guest
        </Button>
        <DrawerClose
          render={
            <Button type="button" variant="ghost" className="h-11 text-base" />
          }
        >
          Cancel
        </DrawerClose>
      </DrawerFooter>
    </form>
  );
}

export function AddGuestRow({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center gap-3 px-3 text-left text-base text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted"
    >
      <span className="flex size-8 items-center justify-center rounded-full border border-dashed border-primary/50">
        <UserPlusIcon className="size-4" />
      </span>
      Add Guest
    </button>
  );
}
