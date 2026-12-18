import { countOfVp } from "~/lib/count-of-vp";
import { standingOf, type StandingPlayer } from "~/lib/game-standing";

interface PlayerCountFact {
  kind: "win-milestone" | "streak-broken" | "win-count";
  playerId: string;
  count: number;
}

interface CountFact {
  kind:
    "streak" | "drought-over" | "close-game" | "blowout" | "group-milestone";
  count: number;
}

interface PlayerFact {
  kind: "debut";
  playerId: string;
}

interface BareFact {
  kind: "debut-win" | "first-win";
}

export type StorylineFact = PlayerCountFact | CountFact | PlayerFact | BareFact;

export type StorylineKind = StorylineFact["kind"];

export interface StoredFact {
  kind: StorylineKind;
  playerId: string | null;
  count: number | null;
}

export function storedFact(fact: StorylineFact): StoredFact {
  return {
    kind: fact.kind,
    playerId: "playerId" in fact ? fact.playerId : null,
    count: "count" in fact ? fact.count : null,
  };
}

export function factFromStored({
  kind,
  playerId,
  count,
}: StoredFact): StorylineFact {
  switch (kind) {
    case "win-milestone":
    case "streak-broken":
    case "win-count":
      if (playerId !== null && count !== null) {
        return { kind, playerId, count };
      }
      break;
    case "streak":
    case "drought-over":
    case "close-game":
    case "blowout":
    case "group-milestone":
      if (count !== null) return { kind, count };
      break;
    case "debut":
      if (playerId !== null) return { kind, playerId };
      break;
    case "debut-win":
    case "first-win":
      return { kind };
  }
  throw new Error(`A stored ${kind} Storyline is missing its Player or count`);
}

export interface Storyline {
  kind: StorylineKind;
  text: string;
}

export interface GameStory {
  number: number;
  storylines: Storyline[];
}

interface ScoredPlayer extends StandingPlayer {
  id: string;
  finalScore: number | null;
}

export interface ScoredGame {
  id: string;
  players: ScoredPlayer[];
}

const MILESTONES = new Set([10, 25, 50, 100, 250, 500, 1000]);

function ordinal(n: number) {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  const suffix = ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}

type NameOf = (playerId: string) => string;

function textOf(fact: StorylineFact, nameOf: NameOf): string {
  switch (fact.kind) {
    case "win-milestone":
    case "win-count":
      return `${nameOf(fact.playerId)}'s ${ordinal(fact.count)} win`;
    case "streak":
      return `${ordinal(fact.count)} win in a row`;
    case "streak-broken":
      return `Ended ${nameOf(fact.playerId)}'s ${fact.count}-game run`;
    case "drought-over":
      return `First win in ${fact.count} games`;
    case "debut-win":
      return "Won on debut";
    case "first-win":
      return "First win!";
    case "close-game":
    case "blowout":
      return `Won by ${countOfVp(fact.count)}`;
    case "group-milestone":
      return `Group's ${ordinal(fact.count)} game`;
    case "debut":
      return `${nameOf(fact.playerId)}'s first game`;
  }
}

export function tell(fact: StorylineFact, nameOf: NameOf): Storyline {
  return { kind: fact.kind, text: textOf(fact, nameOf) };
}

interface PlayerRecord {
  played: number;
  wins: number;
  sinceWin: number;
}

interface Run {
  playerId: string;
  wins: number;
}

function recordOf(records: Map<string, PlayerRecord>, playerId: string) {
  let record = records.get(playerId);
  if (!record) {
    record = { played: 0, wins: 0, sinceWin: 0 };
    records.set(playerId, record);
  }
  return record;
}

function winningMargin(winner: ScoredPlayer, others: readonly ScoredPlayer[]) {
  const otherScores = others.flatMap((other) =>
    other.finalScore === null ? [] : [other.finalScore],
  );
  if (winner.finalScore === null || otherScores.length === 0) return null;
  return winner.finalScore - Math.max(...otherScores);
}

export function factsOf(
  historyOldestFirst: readonly ScoredGame[],
): Map<string, StorylineFact[]> {
  const records = new Map<string, PlayerRecord>();
  let run: Run | null = null;
  const factsByGame = new Map<string, StorylineFact[]>();

  historyOldestFirst.forEach((game, index) => {
    const number = index + 1;
    const standing = standingOf(game);
    const facts: StorylineFact[] = [];
    if (standing) {
      const { winner, others } = standing;
      const winnerRecord = recordOf(records, winner.id);
      const wins = winnerRecord.wins + 1;
      const streak = run?.playerId === winner.id ? run.wins + 1 : 1;

      if (MILESTONES.has(wins)) {
        facts.push({ kind: "win-milestone", playerId: winner.id, count: wins });
      }
      if (streak >= 2) {
        facts.push({ kind: "streak", count: streak });
      }
      const endedRun = run;
      if (
        endedRun &&
        endedRun.wins >= 2 &&
        others.some((other) => other.id === endedRun.playerId)
      ) {
        facts.push({
          kind: "streak-broken",
          playerId: endedRun.playerId,
          count: endedRun.wins,
        });
      }
      if (winnerRecord.wins > 0 && winnerRecord.sinceWin >= 5) {
        facts.push({ kind: "drought-over", count: winnerRecord.sinceWin + 1 });
      }
      const isGroupsFirstGame = index === 0;
      if (winnerRecord.played === 0 && !isGroupsFirstGame) {
        facts.push({ kind: "debut-win" });
      } else if (winnerRecord.wins === 0) {
        facts.push({ kind: "first-win" });
      }
      const margin = winningMargin(winner, others);
      if (margin === 1) {
        facts.push({ kind: "close-game", count: margin });
      } else if (margin !== null && margin >= 5) {
        facts.push({ kind: "blowout", count: margin });
      }
      if (MILESTONES.has(number)) {
        facts.push({ kind: "group-milestone", count: number });
      }
      if (!isGroupsFirstGame) {
        for (const other of others) {
          if ((records.get(other.id)?.played ?? 0) > 0) continue;
          facts.push({ kind: "debut", playerId: other.id });
        }
      }
      if (facts.length === 0) {
        facts.push({ kind: "win-count", playerId: winner.id, count: wins });
      }

      winnerRecord.wins = wins;
      run = { playerId: winner.id, wins: streak };
      winnerRecord.sinceWin = 0;
      for (const other of others) {
        const otherRecord = recordOf(records, other.id);
        otherRecord.sinceWin += 1;
      }
      for (const player of game.players)
        recordOf(records, player.id).played += 1;
    }
    factsByGame.set(game.id, facts);
  });

  return factsByGame;
}
