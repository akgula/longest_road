import { standingOf } from "~/lib/game-standing";
import { shortNames } from "~/lib/short-names";
import { type GamePlayer, type RecordedGame } from "~/server/domain/game";

export type StorylineKind =
  | "win-milestone"
  | "streak"
  | "streak-broken"
  | "drought-over"
  | "debut-win"
  | "first-win"
  | "revenge"
  | "close-game"
  | "blowout"
  | "group-milestone"
  | "debut"
  | "win-count";

export interface Storyline {
  kind: StorylineKind;
  text: string;
}

export interface GameStory {
  number: number;
  storylines: Storyline[];
}

const WIN_MILESTONES = new Set([10, 25, 50, 100, 250]);
const GROUP_MILESTONES = new Set([50, 100, 250, 500, 1000]);

export function ordinal(n: number) {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  const suffix = ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}

function shortNamesIn(history: readonly RecordedGame[]) {
  const namesById = new Map(
    history.flatMap((played) =>
      played.players.map((player) => [player.id, player.name] as const),
    ),
  );
  const ids = [...namesById.keys()];
  const names = shortNames([...namesById.values()]);
  const shortNamesById = new Map(ids.map((id, index) => [id, names[index]!]));
  return (playerId: string) => shortNamesById.get(playerId) ?? playerId;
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
  players: readonly GamePlayer[],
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

function winningMargin(winner: GamePlayer, others: readonly GamePlayer[]) {
  const otherScores = others.flatMap((other) =>
    other.finalScore === null ? [] : [other.finalScore],
  );
  if (winner.finalScore === null || otherScores.length === 0) return null;
  return winner.finalScore - Math.max(...otherScores);
}

function lossRunKey(loserId: string, winnerId: string) {
  return `${loserId}>${winnerId}`;
}

function revengeTargetAmong(
  winnerId: string,
  others: readonly GamePlayer[],
  lossRuns: Map<string, number>,
  excludedId: string | undefined,
) {
  let target: { playerId: string; losses: number } | null = null;
  for (const other of others) {
    if (other.id === excludedId) continue;
    const losses = lossRuns.get(lossRunKey(winnerId, other.id)) ?? 0;
    if (losses >= 2 && losses > (target?.losses ?? 0)) {
      target = { playerId: other.id, losses };
    }
  }
  return target;
}

function recordLossRuns(
  lossRuns: Map<string, number>,
  played: RecordedGame,
  winnerId: string,
) {
  for (const loser of played.players) {
    for (const other of played.players) {
      if (loser.id === other.id) continue;
      const key = lossRunKey(loser.id, other.id);
      if (other.id === winnerId)
        lossRuns.set(key, (lossRuns.get(key) ?? 0) + 1);
      else lossRuns.delete(key);
    }
  }
}

export function storiesOf(
  historyOldestFirst: readonly RecordedGame[],
): Map<string, GameStory> {
  const nameOf = shortNamesIn(historyOldestFirst);
  const records = new Map<string, PlayerRecord>();
  const lossRuns = new Map<string, number>();
  const stories = new Map<string, GameStory>();

  historyOldestFirst.forEach((played, index) => {
    const standing = standingOf(played);
    const storylines: Storyline[] = [];
    if (standing) {
      const { winner, others } = standing;
      const winnerRecord = recordOf(records, winner.id);
      const wins = winnerRecord.wins + 1;
      const streak = winnerRecord.streak + 1;

      if (WIN_MILESTONES.has(wins)) {
        storylines.push({
          kind: "win-milestone",
          text: `${nameOf(winner.id)}'s ${ordinal(wins)} win`,
        });
      }
      if (streak >= 2) {
        storylines.push({
          kind: "streak",
          text: `${ordinal(streak)} win in a row`,
        });
      }
      const endedRun = longestRunAmong(others, records);
      if (endedRun) {
        storylines.push({
          kind: "streak-broken",
          text: `Ended ${nameOf(endedRun.playerId)}'s ${endedRun.streak}-game run`,
        });
      }
      if (winnerRecord.wins > 0 && winnerRecord.sinceWin >= 5) {
        storylines.push({
          kind: "drought-over",
          text: `First win in ${winnerRecord.sinceWin + 1} games`,
        });
      }
      const isGroupsFirstGame = index === 0;
      if (winnerRecord.played === 0 && !isGroupsFirstGame) {
        storylines.push({ kind: "debut-win", text: "Won on debut" });
      } else if (winnerRecord.wins === 0) {
        storylines.push({ kind: "first-win", text: "First win!" });
      }
      const revenge = revengeTargetAmong(
        winner.id,
        others,
        lossRuns,
        endedRun?.playerId,
      );
      if (revenge) {
        storylines.push({
          kind: "revenge",
          text: `Revenge on ${nameOf(revenge.playerId)}`,
        });
      }
      const margin = winningMargin(winner, others);
      if (margin === 1) {
        storylines.push({ kind: "close-game", text: "Won by 1 point" });
      } else if (margin !== null && margin >= 5) {
        storylines.push({ kind: "blowout", text: `Won by ${margin}` });
      }
      const number = index + 1;
      if (GROUP_MILESTONES.has(number)) {
        storylines.push({
          kind: "group-milestone",
          text: `Group's ${ordinal(number)} game`,
        });
      }
      if (!isGroupsFirstGame) {
        for (const other of others) {
          if ((records.get(other.id)?.played ?? 0) > 0) continue;
          storylines.push({
            kind: "debut",
            text: `${nameOf(other.id)}'s first game`,
          });
        }
      }
      if (storylines.length === 0) {
        storylines.push({
          kind: "win-count",
          text: `${nameOf(winner.id)}'s ${ordinal(wins)} win`,
        });
      }

      recordLossRuns(lossRuns, played, winner.id);
      winnerRecord.wins = wins;
      winnerRecord.streak = streak;
      winnerRecord.sinceWin = 0;
      for (const other of others) {
        const otherRecord = recordOf(records, other.id);
        otherRecord.streak = 0;
        otherRecord.sinceWin += 1;
      }
      for (const player of played.players)
        recordOf(records, player.id).played += 1;
    }
    stories.set(played.id, { number: index + 1, storylines });
  });

  return stories;
}
