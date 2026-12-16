"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { groupPath, type CurrentGroup } from "~/components/app/group-tabs";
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
import { GROUP_NAME_MAX_LENGTH } from "~/lib/group-rules";
import { useTRPC } from "~/trpc/react";

export type GroupNameAction = "new" | "rename";

const COPY: Record<
  GroupNameAction,
  { title: string; description: string; submit: string; done: string }
> = {
  new: {
    title: "New Group",
    description: "You'll be its Owner.",
    submit: "Create Group",
    done: "Group created",
  },
  rename: {
    title: "Rename Group",
    description: "Every Member of this Group sees the new name.",
    submit: "Save",
    done: "Group renamed",
  },
};

export function GroupNameDrawer({
  form,
  open,
  onOpenChange,
  current,
}: {
  form: GroupNameAction;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  current: CurrentGroup;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <GroupNameForm
          key={`${form}-${current.id}`}
          form={form}
          current={current}
          onDone={() => onOpenChange(false)}
        />
      </DrawerContent>
    </Drawer>
  );
}

function GroupNameForm({
  form,
  current,
  onDone,
}: {
  form: GroupNameAction;
  current: CurrentGroup;
  onDone: () => void;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const copy = COPY[form];
  const [name, setName] = useState(form === "rename" ? current.name : "");
  const [showEmptyError, setShowEmptyError] = useState(false);

  const createGroup = useMutation(
    trpc.group.create.mutationOptions({
      onSuccess: ({ id }) => {
        onDone();
        toast.success(copy.done);
        router.push(groupPath(id, "games"));
      },
    }),
  );
  const renameGroup = useMutation(
    trpc.group.rename.mutationOptions({
      onSuccess: () => {
        onDone();
        toast.success(copy.done);
        router.refresh();
      },
    }),
  );
  const saving = createGroup.isPending || renameGroup.isPending;
  const failed = createGroup.isError || renameGroup.isError;
  const isEmpty = name.trim() === "";

  return (
    <form
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-4 pb-[env(safe-area-inset-bottom)]"
      onSubmit={(event) => {
        event.preventDefault();
        if (isEmpty) {
          setShowEmptyError(true);
          return;
        }
        if (form === "new") {
          createGroup.mutate({ name });
        } else {
          renameGroup.mutate({ groupId: current.id, name });
        }
      }}
    >
      <DrawerHeader>
        <DrawerTitle className="text-lg">{copy.title}</DrawerTitle>
        <DrawerDescription>{copy.description}</DrawerDescription>
      </DrawerHeader>
      <div className="flex flex-col gap-2 px-4">
        <Label htmlFor="group-name">Name</Label>
        <Input
          id="group-name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setShowEmptyError(false);
          }}
          maxLength={GROUP_NAME_MAX_LENGTH}
          autoComplete="off"
          autoFocus
          aria-invalid={showEmptyError || undefined}
          aria-describedby={
            showEmptyError || failed ? "group-name-error" : undefined
          }
          className="h-11 text-base"
        />
        {(showEmptyError || failed) && (
          <p id="group-name-error" className="text-sm text-destructive">
            {showEmptyError
              ? "Give the Group a name."
              : "Couldn't save the Group. Try again."}
          </p>
        )}
      </div>
      <DrawerFooter>
        <Button type="submit" className="h-11 text-base" disabled={saving}>
          {copy.submit}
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
