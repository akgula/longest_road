export function winsWord(wins: number) {
  return wins === 1 ? "win" : "wins";
}

export function countOfWins(wins: number) {
  return `${wins} ${winsWord(wins)}`;
}
