import { type GroupRole } from "~/server/domain/group";

export type PlayerRole = GroupRole | "guest";

export interface PlayerIdentity {
  name: string;
  imageUrl: string | null;
  role: PlayerRole;
}

export function isGuest(player: Pick<PlayerIdentity, "role">) {
  return player.role === "guest";
}

export function membersThenGuests(a: PlayerIdentity, b: PlayerIdentity) {
  return (
    Number(isGuest(a)) - Number(isGuest(b)) || a.name.localeCompare(b.name)
  );
}
