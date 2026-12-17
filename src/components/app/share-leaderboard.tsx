"use client";

import { useQuery } from "@tanstack/react-query";
import { GlobeIcon } from "lucide-react";
import { useState } from "react";

import { CopyLink } from "~/components/app/copy-link";
import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { publicStatsPath } from "~/lib/public-stats";
import { useTRPC } from "~/trpc/react";

export function ShareLeaderboard({
  groupId,
  groupName,
}: {
  groupId: string;
  groupName: string;
}) {
  const [open, setOpen] = useState(false);
  const trpc = useTRPC();
  const publicLink = useQuery(
    trpc.group.publicLink.queryOptions({ groupId }, { enabled: open }),
  );

  return (
    <>
      <Button
        variant="outline"
        className="h-11 w-full text-base"
        onClick={() => setOpen(true)}
      >
        <GlobeIcon />
        Share the Leaderboard
      </Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <div className="mx-auto flex w-full max-w-md flex-col pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <DrawerHeader>
              <DrawerTitle className="text-lg">
                Share the Leaderboard
              </DrawerTitle>
              <DrawerDescription>
                Anyone with this link can see {groupName}&apos;s Leaderboard
                without signing in. They won&apos;t see Games or Head-to-Head.
              </DrawerDescription>
            </DrawerHeader>
            <div className="px-4 py-3">
              <CopyLink
                link={
                  publicLink.data
                    ? `${window.location.origin}${publicStatsPath(publicLink.data.slug)}`
                    : null
                }
                error={
                  publicLink.isError
                    ? "Couldn't get the link. Close this and try again."
                    : undefined
                }
                copiedMessage="Leaderboard link copied"
                share={{
                  title: `${groupName} Leaderboard`,
                  text: `See who's winning at ${groupName}.`,
                }}
              />
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
