import { RecordGameForm } from "~/components/app/record-game-form";
import { api } from "~/trpc/server";

export default async function RecordGamePage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const { players, canAddGuests } = await api.group.get({ groupId });

  return (
    <RecordGameForm
      groupId={groupId}
      players={players}
      canAddGuests={canAddGuests}
    />
  );
}
