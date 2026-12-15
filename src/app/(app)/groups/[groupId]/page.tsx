import { TRPCError } from "@trpc/server";
import { notFound } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { type PlayerRole } from "~/server/domain/player";
import { api } from "~/trpc/server";

const ROLE_LABELS: Record<PlayerRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  guest: "Guest",
};

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

async function loadGroup(groupId: string) {
  try {
    return await api.group.get({ groupId });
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

export default async function GroupPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const group = await loadGroup(groupId);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight break-words">
        {group.name}
      </h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Players</h2>
        <ul className="flex flex-col divide-y rounded-xl border">
          {group.players.map((player) => (
            <li
              key={player.id}
              className="flex min-h-14 items-center gap-3 px-4 py-2"
            >
              <Avatar size="lg">
                {player.imageUrl && (
                  <AvatarImage src={player.imageUrl} alt="" />
                )}
                <AvatarFallback>{initialsOf(player.name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 truncate font-medium">
                {player.name}
              </span>
              <span className="shrink-0 text-sm text-muted-foreground">
                {ROLE_LABELS[player.role]}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
