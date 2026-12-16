import { PlayerAvatar } from "~/components/app/player-avatar";
import { AvatarGroup } from "~/components/ui/avatar";
import { type DisplayedPlayer } from "~/server/domain/player";

export function AlsoPlayed({
  players,
  avatarClassName,
}: {
  players: DisplayedPlayer[];
  avatarClassName: string | ((player: DisplayedPlayer) => string);
}) {
  return (
    <AvatarGroup
      role="img"
      aria-label={`Also played: ${players.map((player) => player.name).join(", ")}`}
    >
      {players.map((player) => (
        <PlayerAvatar
          key={player.id}
          player={player}
          className={
            typeof avatarClassName === "string"
              ? avatarClassName
              : avatarClassName(player)
          }
        />
      ))}
    </AvatarGroup>
  );
}
