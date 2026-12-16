import { CrownIcon } from "lucide-react";

import { AlsoPlayed } from "~/components/app/also-played";
import { PlayedOn } from "~/components/app/played-on";
import { type RecordedGame } from "~/server/domain/game";

export function VictoryMedal({ game }: { game: RecordedGame }) {
  const others = game.players.filter((player) => !player.isWinner);

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 ring-2 ring-primary">
        <CrownIcon className="size-7 fill-primary/15 text-primary" />
      </span>
      <PlayedOn playedOn={game.playedOn} className="text-sm font-medium" />
      <AlsoPlayed players={others} avatarClassName="size-6 text-xs" />
    </div>
  );
}
