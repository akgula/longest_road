import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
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
  player: Pick<DisplayedPlayer, "name" | "imageUrl" | "role">;
  className?: string;
}) {
  return (
    <Avatar className={className}>
      {player.imageUrl && <AvatarImage src={player.imageUrl} alt="" />}
      <AvatarFallback
        className={cn(
          player.role === "guest" && "border border-dashed bg-background",
        )}
      >
        {initials(player.name)}
      </AvatarFallback>
    </Avatar>
  );
}
