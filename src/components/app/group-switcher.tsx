"use client";

import { ChevronsUpDownIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { type RouterOutputs } from "~/trpc/react";

export function GroupSwitcher({
  groups,
}: {
  groups: RouterOutputs["group"]["listMine"];
}) {
  const { groupId } = useParams<{ groupId?: string }>();
  const current = groups.find((group) => group.id === groupId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-11 min-w-0 max-w-[70vw] justify-start gap-2 px-2 text-base font-semibold sm:max-w-sm"
          />
        }
      >
        <span className="truncate">{current?.name ?? "Your Groups"}</span>
        <ChevronsUpDownIcon className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-72 max-w-[calc(100vw-1.5rem)]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Your Groups</DropdownMenuLabel>
          {groups.map((group) => (
            <DropdownMenuItem
              key={group.id}
              className="min-h-11"
              render={<Link href={`/groups/${group.id}`} />}
            >
              <span className="truncate">{group.name}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11" render={<Link href="/groups" />}>
          <PlusIcon />
          New Group
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
