export function formatWinRate(winRate: number | null) {
  return winRate === null ? "–" : `${Math.round(winRate * 100)}%`;
}
