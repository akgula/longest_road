import { PlayerAvatar } from "~/components/app/player-avatar";
import { Badge } from "~/components/ui/badge";
import { type DisplayedPlayer } from "~/server/domain/player";

export function PlayerRow({
  player,
  trailing,
}: {
  player: Pick<DisplayedPlayer, "name" | "imageUrl" | "role">;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-12 min-w-0 flex-1 items-center gap-3">
      <PlayerAvatar player={player} />
      <span className="truncate text-base">{player.name}</span>
      {player.role === "guest" && (
        <Badge variant="secondary" className="shrink-0">
          Guest
        </Badge>
      )}
      {trailing && <span className="ml-auto shrink-0">{trailing}</span>}
    </div>
  );
}
