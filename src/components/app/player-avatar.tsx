import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { guestColourOf } from "~/lib/guest-colours";
import { isGuest } from "~/lib/player-identity";
import { cn } from "~/lib/utils";
import { type DisplayedPlayer } from "~/server/domain/player";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function PlayerAvatar({
  player,
  className,
}: {
  player: DisplayedPlayer;
  className?: string;
}) {
  return (
    <Avatar className={className}>
      {player.imageUrl && <AvatarImage src={player.imageUrl} alt="" />}
      <AvatarFallback
        className={cn(
          isGuest(player) && [
            "border border-dashed font-medium",
            guestColourOf(player.id),
          ],
        )}
      >
        {initials(player.name)}
      </AvatarFallback>
    </Avatar>
  );
}
