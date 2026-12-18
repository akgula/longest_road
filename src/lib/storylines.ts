import { standingOf, type StandingPlayer } from "~/lib/game-standing";

export type StorylineKind =
  | "win-milestone"
  | "streak"
  | "streak-broken"
  | "drought-over"
  | "debut-win"
  | "first-win"
  | "close-game"
  | "blowout"
  | "group-milestone"
  | "debut"
  | "win-count";

export interface StorylineFact {
  kind: StorylineKind;
  playerId: string | null;
  count: number | null;
}

export interface Storyline {
  kind: StorylineKind;
  text: string;
}

export interface GameStory {
  number: number;
  storylines: Storyline[];
}

export interface GameFacts {
  number: number;
  facts: StorylineFact[];
}

export interface ScoredPlayer extends StandingPlayer {
  id: string;
  finalScore: number | null;
}

export interface ScoredGame {
  id: string;
  players: ScoredPlayer[];
}

const WIN_MILESTONES = new Set([10, 25, 50, 100, 250]);
const GROUP_MILESTONES = new Set([50, 100, 250, 500, 1000]);

export function ordinal(n: number) {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  const suffix = ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}

type NameOf = (playerId: string) => string;

function nthWin({ playerId, count }: StorylineFact, nameOf: NameOf) {
  return `${nameOf(playerId!)}'s ${ordinal(count!)} win`;
}

const TEXT_OF: Record<
  StorylineKind,
  (fact: StorylineFact, nameOf: NameOf) => string
> = {
  "win-milestone": nthWin,
  streak: ({ count }) => `${ordinal(count!)} win in a row`,
  "streak-broken": ({ playerId, count }, nameOf) =>
    `Ended ${nameOf(playerId!)}'s ${count}-game run`,
  "drought-over": ({ count }) => `First win in ${count} games`,
  "debut-win": () => "Won on debut",
  "first-win": () => "First win!",
  "close-game": () => "Won by 1 point",
  blowout: ({ count }) => `Won by ${count}`,
  "group-milestone": ({ count }) => `Group's ${ordinal(count!)} game`,
  debut: ({ playerId }, nameOf) => `${nameOf(playerId!)}'s first game`,
  "win-count": nthWin,
};

export function tell(fact: StorylineFact, nameOf: NameOf): Storyline {
  return { kind: fact.kind, text: TEXT_OF[fact.kind](fact, nameOf) };
}

interface PlayerRecord {
  played: number;
  wins: number;
  streak: number;
  sinceWin: number;
}

function recordOf(records: Map<string, PlayerRecord>, playerId: string) {
  let record = records.get(playerId);
  if (!record) {
    record = { played: 0, wins: 0, streak: 0, sinceWin: 0 };
    records.set(playerId, record);
  }
  return record;
}

function longestRunAmong(
  players: readonly ScoredPlayer[],
  records: Map<string, PlayerRecord>,
) {
  let longest: { playerId: string; streak: number } | null = null;
  for (const player of players) {
    const streak = records.get(player.id)?.streak ?? 0;
    if (streak >= 2 && streak > (longest?.streak ?? 0)) {
      longest = { playerId: player.id, streak };
    }
  }
  return longest;
}

function winningMargin(winner: ScoredPlayer, others: readonly ScoredPlayer[]) {
  const otherScores = others.flatMap((other) =>
    other.finalScore === null ? [] : [other.finalScore],
  );
  if (winner.finalScore === null || otherScores.length === 0) return null;
  return winner.finalScore - Math.max(...otherScores);
}

function fact(
  kind: StorylineKind,
  { playerId = null, count = null }: Partial<StorylineFact> = {},
): StorylineFact {
  return { kind, playerId, count };
}

export function storiesOf(
  historyOldestFirst: readonly ScoredGame[],
): Map<string, GameFacts> {
  const records = new Map<string, PlayerRecord>();
  const stories = new Map<string, GameFacts>();

  historyOldestFirst.forEach((game, index) => {
    const number = index + 1;
    const standing = standingOf(game);
    const facts: StorylineFact[] = [];
    if (standing) {
      const { winner, others } = standing;
      const winnerRecord = recordOf(records, winner.id);
      const wins = winnerRecord.wins + 1;
      const streak = winnerRecord.streak + 1;

      if (WIN_MILESTONES.has(wins)) {
        facts.push(fact("win-milestone", { playerId: winner.id, count: wins }));
      }
      if (streak >= 2) {
        facts.push(fact("streak", { count: streak }));
      }
      const endedRun = longestRunAmong(others, records);
      if (endedRun) {
        facts.push(
          fact("streak-broken", {
            playerId: endedRun.playerId,
            count: endedRun.streak,
          }),
        );
      }
      if (winnerRecord.wins > 0 && winnerRecord.sinceWin >= 5) {
        facts.push(fact("drought-over", { count: winnerRecord.sinceWin + 1 }));
      }
      const isGroupsFirstGame = index === 0;
      if (winnerRecord.played === 0 && !isGroupsFirstGame) {
        facts.push(fact("debut-win"));
      } else if (winnerRecord.wins === 0) {
        facts.push(fact("first-win"));
      }
      const margin = winningMargin(winner, others);
      if (margin === 1) {
        facts.push(fact("close-game", { count: margin }));
      } else if (margin !== null && margin >= 5) {
        facts.push(fact("blowout", { count: margin }));
      }
      if (GROUP_MILESTONES.has(number)) {
        facts.push(fact("group-milestone", { count: number }));
      }
      if (!isGroupsFirstGame) {
        for (const other of others) {
          if ((records.get(other.id)?.played ?? 0) > 0) continue;
          facts.push(fact("debut", { playerId: other.id }));
        }
      }
      if (facts.length === 0) {
        facts.push(fact("win-count", { playerId: winner.id, count: wins }));
      }

      winnerRecord.wins = wins;
      winnerRecord.streak = streak;
      winnerRecord.sinceWin = 0;
      for (const other of others) {
        const otherRecord = recordOf(records, other.id);
        otherRecord.streak = 0;
        otherRecord.sinceWin += 1;
      }
      for (const player of game.players)
        recordOf(records, player.id).played += 1;
    }
    stories.set(game.id, { number, facts });
  });

  return stories;
}
