import { TrophyIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "~/components/app/empty-state";
import { LeaderboardBoard } from "~/components/app/leaderboard-board";
import { Button } from "~/components/ui/button";
import { countOfGames } from "~/lib/count-of-games";
import { publicStatsPath } from "~/lib/public-stats";
import { type PublicLeaderboard } from "~/server/domain/public-stats";

function signInPath(slug: string) {
  const back = publicStatsPath(slug);
  return `/sign-in?${new URLSearchParams({ redirect_url: back }).toString()}`;
}

function subtitleOf(view: PublicLeaderboard, signedIn: boolean) {
  const title = signedIn ? "Public Leaderboard" : "Leaderboard";
  return view.games === 0
    ? title
    : `${title} · ${countOfGames(view.games)} played`;
}

export function PublicStats({
  view,
  slug,
  signedIn,
}: {
  view: PublicLeaderboard;
  slug: string;
  signedIn: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold break-words">{view.groupName}</h1>
        <p className="text-sm text-muted-foreground">
          {subtitleOf(view, signedIn)}
        </p>
      </div>
      {view.entries.length === 0 ? (
        <EmptyState icon={TrophyIcon} title="No Games yet">
          Once {view.groupName} records a Game, everyone who played is ranked
          here by wins.
        </EmptyState>
      ) : (
        <LeaderboardBoard entries={view.entries} />
      )}
      {!signedIn && (
        <div className="flex flex-col gap-3 pt-2">
          <p className="text-center text-sm text-muted-foreground">
            Play in {view.groupName}? Sign in to see your Games and
            Head-to-Head.
          </p>
          <Button
            variant="outline"
            nativeButton={false}
            className="h-11 text-base"
            render={<Link href={signInPath(slug)} />}
          >
            Sign in
          </Button>
        </div>
      )}
    </div>
  );
}
