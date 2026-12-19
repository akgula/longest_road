"use client";

import {
  CheckIcon,
  ChevronsUpDownIcon,
  PencilIcon,
  PlusIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  GroupNameDrawer,
  type GroupNameAction,
} from "~/components/app/group-name-drawer";
import { groupPath, type SwitcherGroup } from "~/components/app/group-tabs";
import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { SidebarMenuButton } from "~/components/ui/sidebar";
import { cn } from "~/lib/utils";
import { type RouterOutputs } from "~/trpc/react";

interface GroupSwitcherProps {
  current: SwitcherGroup;
  groups: RouterOutputs["group"]["listMine"];
}

function useGroupNameForm(current: SwitcherGroup) {
  const [form, setForm] = useState<GroupNameAction>("new");
  const [open, setOpen] = useState(false);

  return {
    openForm: (next: GroupNameAction) => {
      setForm(next);
      setOpen(true);
    },
    formDrawer: (
      <GroupNameDrawer
        form={form}
        open={open}
        onOpenChange={setOpen}
        current={current}
      />
    ),
  };
}

export function SidebarGroupSwitcher({ current, groups }: GroupSwitcherProps) {
  const { openForm, formDrawer } = useGroupNameForm(current);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              size="lg"
              tooltip={current.name}
              className="text-lg font-semibold data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
            />
          }
        >
          <span
            aria-hidden
            className="hidden aspect-square size-8 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground group-data-[collapsible=icon]:flex"
          >
            {current.name.charAt(0).toUpperCase()}
          </span>
          <span className="truncate group-data-[collapsible=icon]:sr-only">
            {current.name}
          </span>
          <ChevronsUpDownIcon className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" className="min-w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Your Groups</DropdownMenuLabel>
            {groups.map((group) => {
              const isCurrent = group.id === current.id;
              return (
                <DropdownMenuItem
                  key={group.id}
                  aria-current={isCurrent ? "page" : undefined}
                  render={<Link href={groupPath(group.id, "games")} />}
                >
                  <CheckIcon
                    aria-hidden
                    className={cn(!isCurrent && "invisible")}
                  />
                  <span
                    className={cn("truncate", isCurrent && "font-semibold")}
                  >
                    {group.name}
                  </span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          {current.canRename && (
            <DropdownMenuItem onClick={() => openForm("rename")}>
              <PencilIcon />
              Rename Group
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => openForm("new")}>
            <PlusIcon />
            New Group
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {formDrawer}
    </>
  );
}

export function GroupSwitcher({ current, groups }: GroupSwitcherProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const groupNameForm = useGroupNameForm(current);

  function openForm(next: GroupNameAction) {
    setSwitcherOpen(false);
    groupNameForm.openForm(next);
  }

  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setSwitcherOpen(true)}
        className="h-11 max-w-[70vw] min-w-0 justify-start gap-2 px-2 text-lg font-semibold md:max-w-xs"
      >
        <span className="truncate">{current.name}</span>
        <ChevronsUpDownIcon className="text-muted-foreground" />
      </Button>

      <Drawer open={switcherOpen} onOpenChange={setSwitcherOpen}>
        <DrawerContent>
          <div className="mx-auto flex w-full max-w-md flex-col gap-2 pb-[env(safe-area-inset-bottom)]">
            <DrawerHeader>
              <DrawerTitle className="text-lg">Your Groups</DrawerTitle>
            </DrawerHeader>
            <ul className="flex flex-col px-2 pt-2">
              {groups.map((group) => {
                const isCurrent = group.id === current.id;
                return (
                  <li key={group.id} className="flex items-center gap-1">
                    <Link
                      href={groupPath(group.id, "games")}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => setSwitcherOpen(false)}
                      className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted"
                    >
                      <CheckIcon
                        aria-hidden
                        className={cn(
                          "size-5 shrink-0",
                          !isCurrent && "invisible",
                        )}
                      />
                      <span
                        className={cn("truncate", isCurrent && "font-semibold")}
                      >
                        {group.name}
                      </span>
                    </Link>
                    {isCurrent && current.canRename && (
                      <Button
                        variant="ghost"
                        aria-label="Rename Group"
                        className="size-11 [&_svg:not([class*='size-'])]:size-5"
                        onClick={() => openForm("rename")}
                      >
                        <PencilIcon />
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="p-4 pt-2">
              <Button
                variant="outline"
                className="h-11 w-full text-base"
                onClick={() => openForm("new")}
              >
                <PlusIcon />
                New Group
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>

      {groupNameForm.formDrawer}
    </>
  );
}
