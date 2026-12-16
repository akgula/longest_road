import { HeadToHead } from "~/components/app/head-to-head";
import { pickedPair } from "~/lib/head-to-head";
import { api } from "~/trpc/server";

export default async function HeadToHeadPage({
  params,
  searchParams,
}: {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ a?: string | string[]; b?: string | string[] }>;
}) {
  const { groupId } = await params;
  const { players, viewerPlayerId } = await api.group.get({ groupId });
  const { first, second } = pickedPair(
    await searchParams,
    new Set(players.map((player) => player.id)),
    viewerPlayerId,
  );
  const record =
    first && second
      ? await api.stats.headToHead({
          groupId,
          firstPlayerId: first,
          secondPlayerId: second,
        })
      : null;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Head-to-Head</h1>
      <HeadToHead
        groupId={groupId}
        players={players}
        first={first}
        second={second}
        record={record}
      />
    </div>
  );
}
