import { type GamePlayer, type RecordedGame } from "~/server/domain/game";

export interface GameStanding {
  winner: GamePlayer;
  others: GamePlayer[];
}

export function standingOf(game: RecordedGame): GameStanding | null {
  const winner = game.players.find((player) => player.isWinner);
  if (!winner) return null;
  return {
    winner,
    others: game.players.filter((player) => !player.isWinner),
  };
}
