import { UserPlusIcon } from "lucide-react";

import { AddGuestButton } from "~/components/app/add-guest-button";
import { EmptyState } from "~/components/app/empty-state";
import { PageColumn } from "~/components/app/page-column";
import { PlayerList } from "~/components/app/player-list";
import { api } from "~/trpc/server";

export default async function PlayersPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const { players, canAddGuests } = await api.group.get({ groupId });

  return (
    <PageColumn>
      <div className="flex items-center justify-between gap-2 md:justify-end">
        <h1 className="text-2xl font-semibold md:sr-only">Players</h1>
        {canAddGuests && <AddGuestButton groupId={groupId} />}
      </div>
      <PlayerList groupId={groupId} players={players} />
      {players.length === 1 && (
        <EmptyState icon={UserPlusIcon} title="Just you so far">
          {canAddGuests
            ? "Add the friends you play with as Guests. Just a name is enough to record their Games."
            : "An Admin adds the friends you play with as Guests."}
        </EmptyState>
      )}
    </PageColumn>
  );
}
