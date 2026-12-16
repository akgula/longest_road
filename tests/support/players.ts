import { type DisplayedPlayer } from "~/server/domain/player";

export function member(name: string): DisplayedPlayer {
  return { id: name.toLowerCase(), name, imageUrl: null, role: "member" };
}
