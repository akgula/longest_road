export function invitePath(token: string) {
  return `/invite/${token}`;
}

export function countOfGames(games: number) {
  return `${games} ${games === 1 ? "Game" : "Games"}`;
}
