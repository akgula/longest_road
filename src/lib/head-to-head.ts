export type Outcome = "first" | "second" | "draw";

export function outcomeOf(
  winnerPlayerId: string | undefined,
  [firstPlayerId, secondPlayerId]: readonly [string, string],
): Outcome {
  if (winnerPlayerId === firstPlayerId) return "first";
  if (winnerPlayerId === secondPlayerId) return "second";
  return "draw";
}

export const OUTCOME_COLOURS: Record<Outcome, string> = {
  first: "bg-primary text-primary-foreground",
  second: "bg-foreground/85 text-background",
  draw: "border text-muted-foreground",
};

export function outcomeLabel(
  outcome: Outcome,
  [firstName, secondName]: readonly [string, string],
) {
  if (outcome === "first") return `${firstName} won`;
  if (outcome === "second") return `${secondName} won`;
  return "Draw";
}

export function pickedPair(
  { a, b }: { a?: string | string[]; b?: string | string[] },
  playerIds: ReadonlySet<string>,
  viewerPlayerId: string,
) {
  const known = (id: string | string[] | undefined) =>
    typeof id === "string" && playerIds.has(id) ? id : null;
  const second = known(b);
  const first =
    a === undefined
      ? viewerPlayerId === second
        ? null
        : viewerPlayerId
      : known(a);
  return { first, second: second === first ? null : second };
}
