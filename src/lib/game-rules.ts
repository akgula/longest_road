export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const MAX_FINAL_SCORE = 15;

export interface ScoredPlayer {
  playerId: string;
  finalScore: number | null;
}

export function winnerHasTopScore(
  players: readonly ScoredPlayer[],
  winnerPlayerId: string,
) {
  const winnerScore = players.find(
    (player) => player.playerId === winnerPlayerId,
  )?.finalScore;
  if (winnerScore === null || winnerScore === undefined) return true;
  return players.every(
    (player) =>
      player.playerId === winnerPlayerId ||
      player.finalScore === null ||
      player.finalScore < winnerScore,
  );
}
