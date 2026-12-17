import { CrownIcon } from "lucide-react";

import { AlsoPlayed } from "~/components/app/also-played";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { type RecordedGame } from "~/server/domain/game";

export function MiniGameCard({ game }: { game: RecordedGame }) {
  const winner = game.players.find((player) => player.isWinner);
  const others = game.players.filter((player) => !player.isWinner);
  if (!winner) return null;

  return (
    <div className="flex items-end justify-center gap-4 rounded-lg border px-4 py-3">
      <div className="flex flex-col items-center gap-0.5">
        <CrownIcon
          aria-label={`${winner.name} won`}
          className="size-4 fill-primary/15 text-primary"
        />
        <PlayerAvatar player={winner} className="size-10 ring-2 ring-primary" />
      </div>
      <AlsoPlayed players={others} avatarClassName="size-10" />
    </div>
  );
}
