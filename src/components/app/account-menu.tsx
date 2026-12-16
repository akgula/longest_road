"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { LogOutIcon, UserIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

export function AccountMenu() {
  const { user } = useUser();
  const clerk = useClerk();
  const name = user?.fullName ?? user?.username ?? "";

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
        <Avatar>
          {user?.imageUrl && <AvatarImage src={user.imageUrl} alt="" />}
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          className="min-h-11 text-base md:min-h-9 md:text-sm"
          onClick={() => clerk.openUserProfile()}
        >
          <UserIcon />
          Manage account
        </DropdownMenuItem>
        <DropdownMenuItem
          className="min-h-11 text-base md:min-h-9 md:text-sm"
          onClick={() => void clerk.signOut({ redirectUrl: "/" })}
        >
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
