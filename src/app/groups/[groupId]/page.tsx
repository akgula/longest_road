import { redirect } from "next/navigation";

import { groupPath } from "~/components/app/group-tabs";

export default async function GroupPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  redirect(groupPath(groupId, "games"));
}
