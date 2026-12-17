import { auth } from "@clerk/nextjs/server";
import { type Metadata } from "next";
import { redirect } from "next/navigation";

import { groupPath } from "~/components/app/group-tabs";
import { InviteCard } from "~/components/app/invite-card";
import { PlainFrame } from "~/components/app/plain-frame";
import { api } from "~/trpc/server";

export const metadata: Metadata = {
  title: "You're invited · Longest Road",
  robots: { index: false },
};

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ accept?: string | string[] }>;
}) {
  const { token } = await params;
  const { accept } = await searchParams;
  const { userId } = await auth();
  const view = await api.invite.lookup({ token });
  if (view.state === "joined") redirect(groupPath(view.groupId, "games"));

  return (
    <PlainFrame signedIn={userId !== null}>
      <InviteCard token={token} view={view} autoAccept={accept === "1"} />
    </PlainFrame>
  );
}
