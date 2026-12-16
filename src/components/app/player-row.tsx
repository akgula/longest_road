import { PlayerAvatar } from "~/components/app/player-avatar";
import { Badge } from "~/components/ui/badge";
import { isGuest } from "~/lib/player-identity";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";

export function PlayerRow({
  player,
  bold = false,
  trailing,
}: {
  player: DisplayedPlayer;
  bold?: boolean;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-12 min-w-0 flex-1 items-center gap-3">
      <PlayerAvatar player={player} />
      <span className={cn("truncate text-base", bold && "font-semibold")}>
        {player.name}
      </span>
      {isGuest(player) && (
        <Badge variant="secondary" className="shrink-0">
          Guest
        </Badge>
      )}
      {trailing && <span className="ml-auto shrink-0">{trailing}</span>}
    </div>
  );
}
