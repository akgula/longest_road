export interface RankedGame {
  winnerPlayerId: string;
  playerIds: readonly string[];
  playedOn: string;
  createdAt: Date;
}

interface LatestWin {
  playedOn: string;
  createdAt: Date;
}

export interface Standing {
  player: { id: string; name: string };
  wins: number;
  games: number;
}

interface TieBreaks extends Standing {
  headToHeadWins: number;
  latestWin: LatestWin | null;
}

function laterFirst(a: LatestWin | null, b: LatestWin | null) {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  return (
    b.playedOn.localeCompare(a.playedOn) ||
    b.createdAt.getTime() - a.createdAt.getTime()
  );
}

function byRanking(a: TieBreaks, b: TieBreaks) {
  return (
    b.wins - a.wins ||
    b.headToHeadWins - a.headToHeadWins ||
    b.wins * a.games - a.wins * b.games ||
    laterFirst(a.latestWin, b.latestWin) ||
    a.player.name.localeCompare(b.player.name)
  );
}

function latestWinOf(wonGames: readonly RankedGame[]): LatestWin | null {
  return wonGames.reduce<LatestWin | null>(
    (latest, game) =>
      latest === null || laterFirst(game, latest) < 0 ? game : latest,
    null,
  );
}

export function rankStandings<S extends Standing>(
  standings: readonly S[],
  games: readonly RankedGame[],
): S[] {
  const levelOnWins = (standing: Standing) =>
    new Set(
      standings
        .filter(
          (other) =>
            other.wins === standing.wins &&
            other.player.id !== standing.player.id,
        )
        .map((other) => other.player.id),
    );

  const withTieBreaks = standings.map((standing) => {
    const level = levelOnWins(standing);
    const wonGames = games.filter(
      (game) => game.winnerPlayerId === standing.player.id,
    );
    return {
      standing,
      tieBreaks: {
        ...standing,
        headToHeadWins: wonGames.filter((game) =>
          game.playerIds.some((playerId) => level.has(playerId)),
        ).length,
        latestWin: latestWinOf(wonGames),
      },
    };
  });

  return withTieBreaks
    .sort((a, b) => byRanking(a.tieBreaks, b.tieBreaks))
    .map(({ standing }) => standing);
}
