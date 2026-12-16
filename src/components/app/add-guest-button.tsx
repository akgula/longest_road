"use client";

import { UserPlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AddGuestDrawer } from "~/components/app/add-guest-drawer";
import { Button } from "~/components/ui/button";

export function AddGuestButton({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        className="h-11 text-base"
        onClick={() => setOpen(true)}
      >
        <UserPlusIcon />
        Add Guest
      </Button>
      <AddGuestDrawer
        groupId={groupId}
        open={open}
        onOpenChange={setOpen}
        onAdded={() => router.refresh()}
      />
    </>
  );
}
