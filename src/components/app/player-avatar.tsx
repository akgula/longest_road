import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { isGuest, type PlayerIdentity } from "~/lib/player-identity";
import { cn } from "~/lib/utils";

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
  player: PlayerIdentity;
  className?: string;
}) {
  return (
    <Avatar className={className}>
      {player.imageUrl && <AvatarImage src={player.imageUrl} alt="" />}
      <AvatarFallback
        className={cn(isGuest(player) && "border border-dashed bg-background")}
      >
        {initials(player.name)}
      </AvatarFallback>
    </Avatar>
  );
}
