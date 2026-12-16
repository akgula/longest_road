import { UserPlusIcon } from "lucide-react";

import { AddGuestButton } from "~/components/app/add-guest-button";
import { EmptyState } from "~/components/app/empty-state";
import { PlayerRow } from "~/components/app/player-row";
import { api } from "~/trpc/server";

export default async function PlayersPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const { players, canAddGuests } = await api.group.get({ groupId });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Players</h1>
        {canAddGuests && <AddGuestButton groupId={groupId} />}
      </div>
      <ul className="flex flex-col divide-y">
        {players.map((player) => (
          <li key={player.id}>
            <PlayerRow player={player} />
          </li>
        ))}
      </ul>
      {players.length === 1 && (
        <EmptyState icon={UserPlusIcon} title="Just you so far">
          {canAddGuests
            ? "Add the friends you play with as Guests. Just a name is enough to record their Games."
            : "An Admin adds the friends you play with as Guests."}
        </EmptyState>
      )}
    </div>
  );
}
