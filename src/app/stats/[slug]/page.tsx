import { auth } from "@clerk/nextjs/server";
import { type Metadata } from "next";
import { redirect } from "next/navigation";
import { cache } from "react";

import { AppFrame } from "~/components/app/app-frame";
import { groupPath } from "~/components/app/group-tabs";
import { PageColumn } from "~/components/app/page-column";
import { PlainFrame } from "~/components/app/plain-frame";
import { PublicStats } from "~/components/app/public-stats";
import { countOfWins } from "~/lib/count-of-wins";
import { shortNames } from "~/lib/short-names";
import { type PublicLeaderboard } from "~/server/domain/public-stats";
import { orNotFound } from "~/trpc/or-not-found";
import { api } from "~/trpc/server";

interface PublicStatsParams {
  params: Promise<{ slug: string }>;
}

const lookUp = cache((slug: string) =>
  orNotFound(api.stats.publicLeaderboard({ slug })),
);

function previewOf({ entries }: PublicLeaderboard) {
  const [leader] = entries;
  if (!leader) return "No Games yet.";
  const [leaderName] = shortNames(entries.map((entry) => entry.player.name));
  return `${leaderName} leads with ${countOfWins(leader.wins)}.`;
}

export async function generateMetadata({
  params,
}: PublicStatsParams): Promise<Metadata> {
  const view = await lookUp((await params).slug);
  const robots = { index: false };
  if (view.state === "member") return { title: "Longest Road", robots };
  return {
    title: `${view.groupName} Leaderboard · Longest Road`,
    description: previewOf(view),
    robots,
  };
}

async function viewersOwnGroup() {
  const { groupId } = await api.group.land();
  const [current, groups] = await Promise.all([
    api.group.get({ groupId }),
    api.group.listMine(),
  ]);
  return { current, groups };
}

export default async function PublicStatsPage({ params }: PublicStatsParams) {
  const { slug } = await params;
  const view = await lookUp(slug);
  if (view.state === "member") {
    redirect(groupPath(view.groupId, "leaderboard"));
  }

  const { userId } = await auth();
  if (userId === null) {
    return (
      <PlainFrame signedIn={false}>
        <PublicStats view={view} slug={slug} signedIn={false} />
      </PlainFrame>
    );
  }

  const { current, groups } = await viewersOwnGroup();
  return (
    <AppFrame
      current={current}
      groups={groups}
      noTabLit
      title="Public Leaderboard"
    >
      <PageColumn>
        <PublicStats view={view} slug={slug} signedIn />
      </PageColumn>
    </AppFrame>
  );
}
