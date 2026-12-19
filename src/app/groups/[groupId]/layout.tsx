import { TRPCError } from "@trpc/server";
import { notFound } from "next/navigation";

import { AppFrame } from "~/components/app/app-frame";
import { api } from "~/trpc/server";

async function openGroup(groupId: string) {
  try {
    const group = await api.group.get({ groupId });
    await api.group.visit({ groupId });
    return group;
  } catch (error) {
    if (
      error instanceof TRPCError &&
      (error.code === "NOT_FOUND" || error.code === "BAD_REQUEST")
    ) {
      notFound();
    }
    throw error;
  }
}

export default async function GroupLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ groupId: string }>;
}>) {
  const { groupId } = await params;
  const group = await openGroup(groupId);
  const groups = await api.group.listMine();

  return (
    <AppFrame current={group} groups={groups} pinLeaderboard>
      {children}
    </AppFrame>
  );
}
