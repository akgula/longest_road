"use client";

import { useClerk } from "@clerk/nextjs";
import { useMutation } from "@tanstack/react-query";
import { Link2OffIcon, UserCheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "~/components/app/empty-state";
import { groupPath } from "~/components/app/group-tabs";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { countOfGames } from "~/lib/count-of-games";
import { invitePath } from "~/lib/invite";
import {
  type AlreadyMember,
  type InviteView,
  type JoinedGroup,
  type NoLongerValid,
  type OpenInvite,
} from "~/server/domain/invite";
import { useTRPC } from "~/trpc/react";

function signInToAcceptPath(token: string) {
  const back = `${invitePath(token)}?accept=1`;
  return `/sign-in?${new URLSearchParams({ redirect_url: back }).toString()}`;
}

function welcome({ groupName, guestName, games }: JoinedGroup) {
  toast.success(`Welcome to ${groupName}`, {
    description:
      games === 0
        ? undefined
        : `${guestName}'s ${countOfGames(games)} ${games === 1 ? "is" : "are"} now yours.`,
  });
}

export function InviteCard({
  token,
  view,
  autoAccept,
}: {
  token: string;
  view: InviteView;
  autoAccept: boolean;
}) {
  const router = useRouter();
  const trpc = useTRPC();
  const [refusal, setRefusal] = useState<NoLongerValid | AlreadyMember | null>(
    null,
  );
  const accept = useMutation(
    trpc.invite.accept.mutationOptions({
      onSuccess: (outcome) => {
        if (outcome.state === "joined") {
          welcome(outcome);
          router.replace(groupPath(outcome.groupId, "games"));
        } else {
          setRefusal(outcome);
        }
      },
    }),
  );
  const startedAutoAccept = useRef(false);
  const canAccept = view.state === "open" && view.viewerName !== null;

  useEffect(() => {
    if (!autoAccept || !canAccept || startedAutoAccept.current) return;
    startedAutoAccept.current = true;
    window.history.replaceState(null, "", invitePath(token));
    accept.mutate({ token });
  }, [autoAccept, canAccept, accept, token]);

  const current = refusal ?? view;
  switch (current.state) {
    case "invalid":
      return <NoLongerValidState groupName={current.groupName} />;
    case "alreadyMember":
      return <AlreadyMemberState refusal={current} />;
    case "joined":
      return null;
    case "open":
      return (
        <OpenInviteCard
          invite={current}
          token={token}
          accepting={
            accept.isPending ||
            accept.isSuccess ||
            (autoAccept && canAccept && accept.isIdle)
          }
          failed={accept.isError}
          onAccept={() => accept.mutate({ token })}
        />
      );
  }
}

function OpenInviteCard({
  invite,
  token,
  accepting,
  failed,
  onAccept,
}: {
  invite: OpenInvite;
  token: string;
  accepting: boolean;
  failed: boolean;
  onAccept: () => void;
}) {
  const clerk = useClerk();
  const { guest } = invite;

  return (
    <Card>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 text-center">
          <p className="text-sm text-muted-foreground">
            {invite.invitedBy
              ? `${invite.invitedBy} invited you to join`
              : "You're invited to join"}
          </p>
          <p className="text-2xl font-semibold break-words">
            {invite.groupName}
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <PlayerAvatar player={guest} className="size-12" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-medium">
                Play as {guest.name}
              </span>
              <Badge variant="secondary">Guest</Badge>
            </div>
            <span className="text-sm text-muted-foreground">
              {invite.wins} {invite.wins === 1 ? "win" : "wins"} in{" "}
              {countOfGames(invite.games)}
            </span>
          </div>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          Accepting makes {guest.name}&apos;s Games yours. You&apos;ll show up
          with your own name and picture.
        </p>
        {invite.viewerName === null ? (
          <div className="flex flex-col gap-2 text-center">
            <Button
              nativeButton={false}
              className="h-11 text-base"
              render={<Link href={signInToAcceptPath(token)} />}
            >
              Sign in to accept
            </Button>
            <p className="text-sm text-muted-foreground">
              New here? You can create an account there.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 text-center">
            <Button
              className="h-11 text-base"
              disabled={accepting}
              onClick={onAccept}
            >
              {accepting ? "Accepting…" : "Accept invite"}
            </Button>
            {failed && (
              <p className="text-sm text-destructive">
                Couldn&apos;t accept the invite. Try again.
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              Signed in as {invite.viewerName} ·{" "}
              <Button
                variant="link"
                className="h-11 px-1 text-sm font-medium"
                onClick={() =>
                  void clerk.signOut({ redirectUrl: invitePath(token) })
                }
              >
                Not you?
              </Button>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function NoLongerValidState({ groupName }: { groupName: string | null }) {
  return (
    <EmptyState icon={Link2OffIcon} title="This invite is no longer valid">
      {groupName
        ? `It has already been used. Ask an Admin of ${groupName} for a new link.`
        : "Ask an Admin for a new link."}
    </EmptyState>
  );
}

function AlreadyMemberState({ refusal }: { refusal: AlreadyMember }) {
  return (
    <EmptyState
      icon={UserCheckIcon}
      title={`You're already in ${refusal.groupName}`}
      action={
        <Button
          nativeButton={false}
          className="mt-2 h-11 text-base"
          render={<Link href={groupPath(refusal.groupId, "games")} />}
        >
          Open {refusal.groupName}
        </Button>
      }
    >
      This invite is for {refusal.guestName}, but you already play in{" "}
      {refusal.groupName} as {refusal.memberName}. Ask an Admin if it was meant
      for someone else.
    </EmptyState>
  );
}
