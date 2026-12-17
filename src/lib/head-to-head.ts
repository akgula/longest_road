export type PlayerPair = readonly [string, string];

export interface HeadToHeadPicks {
  first: string | null;
  second: string | null;
}

export function picksOf([first, second]: PlayerPair): HeadToHeadPicks {
  return { first, second };
}

export type Outcome = "first" | "second" | "draw";

export function outcomeOf(
  winnerPlayerId: string | undefined,
  [firstPlayerId, secondPlayerId]: PlayerPair,
): Outcome {
  if (winnerPlayerId === firstPlayerId) return "first";
  if (winnerPlayerId === secondPlayerId) return "second";
  return "draw";
}

export function outcomeOfGame(
  game: { players: { id: string; isWinner: boolean }[] },
  pair: PlayerPair,
) {
  return outcomeOf(game.players.find((player) => player.isWinner)?.id, pair);
}

export const OUTCOME_LETTERS: Record<Outcome, string> = {
  first: "W",
  second: "L",
  draw: "D",
};

export const OUTCOME_COLOURS: Record<Outcome, string> = {
  first: "bg-primary text-primary-foreground",
  second: "bg-foreground/85 text-background",
  draw: "border text-muted-foreground",
};

export function outcomeLabel(
  outcome: Outcome,
  [firstPlayerId, secondPlayerId]: PlayerPair,
  shortNameOf: (playerId: string) => string,
) {
  if (outcome === "first") return `${shortNameOf(firstPlayerId)} won`;
  if (outcome === "second") return `${shortNameOf(secondPlayerId)} won`;
  return "Draw";
}

export function wholePercents(counts: readonly number[]) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return counts.map(() => 0);

  const exact = counts.map((count) => (count / total) * 100);
  const percents = exact.map(Math.floor);
  const leftOver = 100 - percents.reduce((sum, percent) => sum + percent, 0);
  const byLargestRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of byLargestRemainder.slice(0, leftOver)) {
    percents[index] = (percents[index] ?? 0) + 1;
  }
  return percents;
}

export interface HeadToHeadSearch {
  a?: string | string[];
  b?: string | string[];
}

export function pickedPair(
  { a, b }: HeadToHeadSearch,
  playerIds: ReadonlySet<string>,
  viewerPlayerId: string,
): HeadToHeadPicks {
  const playerIdInGroup = (id: string | string[] | undefined) =>
    typeof id === "string" && playerIds.has(id) ? id : null;
  const second = playerIdInGroup(b);
  const first =
    a === undefined
      ? viewerPlayerId === second
        ? null
        : viewerPlayerId
      : playerIdInGroup(a);
  return { first, second: second === first ? null : second };
}
