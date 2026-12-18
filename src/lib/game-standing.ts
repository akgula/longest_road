export interface StandingPlayer {
  isWinner: boolean;
}

export interface GameStanding<P extends StandingPlayer> {
  winner: P;
  others: P[];
}

export function standingOf<P extends StandingPlayer>(game: {
  players: P[];
}): GameStanding<P> | null {
  const winner = game.players.find((player) => player.isWinner);
  if (!winner) return null;
  return {
    winner,
    others: game.players.filter((player) => !player.isWinner),
  };
}
