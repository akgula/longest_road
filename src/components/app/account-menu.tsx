"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { ChevronsUpDownIcon, LogOutIcon, UserIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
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
import { SidebarMenuButton } from "~/components/ui/sidebar";

const ITEM_CLASS = "min-h-11 text-base md:min-h-9 md:text-sm";

function AccountAvatar({
  name,
  imageUrl,
}: {
  name: string;
  imageUrl?: string;
}) {
  return (
    <Avatar>
      {imageUrl && <AvatarImage src={imageUrl} alt="" />}
      <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

function useAccount() {
  const { user } = useUser();
  return {
    name: user?.fullName ?? user?.username ?? "",
    email: user?.primaryEmailAddress?.emailAddress,
    imageUrl: user?.imageUrl,
  };
}

function NameAndEmail({ name, email }: { name: string; email?: string }) {
  return (
    <span className="grid min-w-0 flex-1 text-left leading-tight">
      <span className="truncate font-medium">{name}</span>
      {email && (
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      )}
    </span>
  );
}

function AccountMenuContent({
  side,
  align,
}: {
  side?: "bottom" | "right";
  align: "start" | "end";
}) {
  const clerk = useClerk();
  const { name, email, imageUrl } = useAccount();

  return (
    <DropdownMenuContent side={side} align={align} className="min-w-56">
      <DropdownMenuGroup>
        <DropdownMenuLabel className="flex items-center gap-2 px-1.5 py-1.5 text-sm font-normal text-foreground">
          <AccountAvatar name={name} imageUrl={imageUrl} />
          <NameAndEmail name={name} email={email} />
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem
          className={ITEM_CLASS}
          onClick={() => clerk.openUserProfile()}
        >
          <UserIcon />
          Manage account
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={ITEM_CLASS}
        onClick={() => void clerk.signOut({ redirectUrl: "/" })}
      >
        <LogOutIcon />
        Sign out
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}

export function AccountMenu() {
  const { name, imageUrl } = useAccount();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            aria-label="Account"
            className="size-11 rounded-full p-0"
          />
        }
      >
        <AccountAvatar name={name} imageUrl={imageUrl} />
      </DropdownMenuTrigger>
      <AccountMenuContent align="end" />
    </DropdownMenu>
  );
}

export function SidebarAccountMenu() {
  const { name, email, imageUrl } = useAccount();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            aria-label="Account"
            className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
          />
        }
      >
        <AccountAvatar name={name} imageUrl={imageUrl} />
        <NameAndEmail name={name} email={email} />
        <ChevronsUpDownIcon className="ml-auto" />
      </DropdownMenuTrigger>
      <AccountMenuContent side="right" align="end" />
    </DropdownMenu>
  );
}
