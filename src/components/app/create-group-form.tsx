"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { GROUP_NAME_MAX_LENGTH } from "~/lib/group-rules";
import { api } from "~/trpc/react";

export function CreateGroupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const createGroup = api.group.create.useMutation({
    onSuccess: ({ id }) => {
      router.push(`/groups/${id}`);
      router.refresh();
    },
  });

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        createGroup.mutate({ name });
      }}
    >
      <Label htmlFor="group-name">Group name</Label>
      <Input
        id="group-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Catan Sundays"
        maxLength={GROUP_NAME_MAX_LENGTH}
        autoComplete="off"
        required
        className="h-12 text-base"
      />
      {createGroup.error && (
        <p className="text-sm text-destructive">
          Couldn&apos;t create the Group. Check the name and try again.
        </p>
      )}
      <Button
        type="submit"
        className="h-12 text-base"
        disabled={createGroup.isPending || name.trim() === ""}
      >
        {createGroup.isPending ? "Creating…" : "Create Group"}
      </Button>
    </form>
  );
}
