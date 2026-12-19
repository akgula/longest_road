import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { z } from "zod";

import {
  MAX_FINAL_SCORE,
  MAX_PLAYERS,
  MIN_PLAYERS,
  winnerHasTopScore,
} from "~/lib/game-rules";
import { type PlayerPair } from "~/lib/head-to-head";
import { isTimeZone, todayIn } from "~/lib/played-on";
import { shortNames } from "~/lib/short-names";
import {
  factFromStored,
  factsOf,
  type GameStory,
  type ScoredGame,
  storedFact,
  type Storyline,
  type StorylineFact,
  tell,
} from "~/lib/storylines";
import { type Database } from "~/server/db/database";
import {
  gamePlayers,
  gameStorylines,
  games,
  players,
} from "~/server/db/schema";
import { type Group } from "~/server/domain/group";
import { type DisplayedPlayer, listPlayersOf } from "~/server/domain/player";
import { RuleViolation } from "~/server/domain/rule-violation";
import { type ProfileLookup } from "~/server/profiles/profile-lookup";

export const recordGameInput = z
  .object({
    playedOn: z.string().date(),
    timeZone: z.string().refine(isTimeZone, {
      message: "Send the recorder's time zone, e.g. Europe/London.",
    }),
    players: z
      .array(
        z.object({
          playerId: z.string().uuid(),
          finalScore: z.number().int().min(0).max(MAX_FINAL_SCORE).nullable(),
        }),
      )
      .min(MIN_PLAYERS)
      .max(MAX_PLAYERS)
      .refine(
        (lineUp) =>
          new Set(lineUp.map((player) => player.playerId)).size ===
          lineUp.length,
        { message: "Each Player can play only once in a Game." },
      ),
    winnerPlayerId: z.string().uuid(),
  })
  .refine((game) => game.playedOn <= todayIn(game.timeZone), {
    message: "A Game can't be played in the future.",
    path: ["playedOn"],
  })
  .refine(
    (game) =>
      game.players.some((player) => player.playerId === game.winnerPlayerId),
    {
      message: "The Winner must be one of the Players.",
      path: ["winnerPlayerId"],
    },
  )
  .refine((game) => winnerHasTopScore(game.players, game.winnerPlayerId), {
    message:
      "The Winner must have a higher Final Score than every other Player.",
    path: ["players"],
  });

export type RecordGameInput = z.infer<typeof recordGameInput>;

export interface GamePlayer extends DisplayedPlayer {
  finalScore: number | null;
  isWinner: boolean;
}

export interface RecordedGame {
  id: string;
  playedOn: string;
  players: GamePlayer[];
}

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

async function requirePlayersOf(
  tx: Transaction,
  groupId: string,
  game: RecordGameInput,
) {
  const playerIds = game.players.map((player) => player.playerId);
  const inGroup = await tx
    .select({ id: players.id })
    .from(players)
    .where(and(eq(players.groupId, groupId), inArray(players.id, playerIds)));
  if (inGroup.length !== playerIds.length) {
    throw new RuleViolation("Every Player must belong to the Game's Group.");
  }
}

async function insertLineUp(
  tx: Transaction,
  gameId: string,
  game: RecordGameInput,
) {
  await tx.insert(gamePlayers).values(
    game.players.map(({ playerId, finalScore }) => ({
      gameId,
      playerId,
      finalScore,
    })),
  );
}

export async function recordGame(
  db: Database,
  {
    groupId,
    recordedByUserId,
    game,
  }: { groupId: string; recordedByUserId: string; game: RecordGameInput },
) {
  return db.transaction(async (tx) => {
    await requirePlayersOf(tx, groupId, game);

    const [recorded] = await tx
      .insert(games)
      .values({
        groupId,
        playedOn: game.playedOn,
        winnerPlayerId: game.winnerPlayerId,
        recordedByUserId,
      })
      .returning();
    if (!recorded) throw new Error("Inserting a Game returned no row");

    await insertLineUp(tx, recorded.id, game);
    await storeStorylinesOf(tx, groupId, recorded.id);

    return recorded;
  });
}

export interface GameRef {
  groupId: string;
  gameId: string;
}

export interface GameCorrection extends GameRef {
  game: RecordGameInput;
}

export async function correctGame(
  db: Database,
  { groupId, gameId, game }: GameCorrection,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    await requirePlayersOf(tx, groupId, game);
    const [corrected] = await tx
      .update(games)
      .set({
        playedOn: game.playedOn,
        winnerPlayerId: game.winnerPlayerId,
        updatedAt: sql`now()`,
      })
      .where(and(eq(games.id, gameId), eq(games.groupId, groupId)))
      .returning({ id: games.id });
    if (!corrected) return false;

    await tx.delete(gamePlayers).where(eq(gamePlayers.gameId, gameId));
    await insertLineUp(tx, gameId, game);
    await tx.delete(gameStorylines).where(eq(gameStorylines.gameId, gameId));
    await storeStorylinesOf(tx, groupId, gameId);
    return true;
  });
}

export async function deleteGame(
  db: Database,
  { groupId, gameId }: GameRef,
): Promise<boolean> {
  const deleted = await db
    .delete(games)
    .where(and(eq(games.id, gameId), eq(games.groupId, groupId)))
    .returning({ id: games.id });
  return deleted.length > 0;
}

function byStanding(a: GamePlayer, b: GamePlayer) {
  return (
    Number(b.isWinner) - Number(a.isWinner) ||
    (b.finalScore ?? -1) - (a.finalScore ?? -1) ||
    a.name.localeCompare(b.name)
  );
}

export function sharedGameIds(
  db: Database,
  [firstPlayerId, secondPlayerId]: PlayerPair,
) {
  return db
    .select({ gameId: gamePlayers.gameId })
    .from(gamePlayers)
    .where(inArray(gamePlayers.playerId, [firstPlayerId, secondPlayerId]))
    .groupBy(gamePlayers.gameId)
    .having(sql`count(*) = 2`);
}

interface GameFilters {
  gameId?: string;
  wonBy?: string;
  sharedBy?: PlayerPair;
}

const PLAY_ORDER = [games.playedOn, games.createdAt, games.id];

async function gamesAmong(
  db: Database,
  group: Pick<Group, "id">,
  groupPlayers: readonly DisplayedPlayer[],
  { gameId, wonBy, sharedBy }: GameFilters,
): Promise<RecordedGame[]> {
  const gameRows = await db
    .select()
    .from(games)
    .where(
      and(
        eq(games.groupId, group.id),
        gameId === undefined ? undefined : eq(games.id, gameId),
        wonBy === undefined ? undefined : eq(games.winnerPlayerId, wonBy),
        sharedBy === undefined
          ? undefined
          : inArray(games.id, sharedGameIds(db, sharedBy)),
      ),
    )
    .orderBy(...PLAY_ORDER.map((column) => desc(column)));
  if (gameRows.length === 0) return [];

  const participationRows = await db
    .select()
    .from(gamePlayers)
    .where(
      inArray(
        gamePlayers.gameId,
        gameRows.map((game) => game.id),
      ),
    );
  const playersById = new Map(
    groupPlayers.map((player) => [player.id, player]),
  );

  return gameRows.map((game) => ({
    id: game.id,
    playedOn: game.playedOn,
    players: participationRows
      .filter((row) => row.gameId === game.id)
      .flatMap((row) => {
        const player = playersById.get(row.playerId);
        if (!player) return [];
        return [
          {
            ...player,
            finalScore: row.finalScore,
            isWinner: row.playerId === game.winnerPlayerId,
          },
        ];
      })
      .sort(byStanding),
  }));
}

export async function listGamesOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
  filters: Omit<GameFilters, "gameId"> = {},
): Promise<RecordedGame[]> {
  return gamesAmong(
    db,
    group,
    await listPlayersOf(db, profiles, group),
    filters,
  );
}

function playedNoLaterThan(gameId: string) {
  const playOrder = sql.join(PLAY_ORDER, sql`, `);
  return sql`(${playOrder}) <= (select ${playOrder} from ${games} where ${games.id} = ${gameId})`;
}

async function scoredHistoryOf(
  db: Database,
  groupId: string,
  upTo?: string,
): Promise<ScoredGame[]> {
  const gameRows = await db
    .select({ id: games.id, winnerPlayerId: games.winnerPlayerId })
    .from(games)
    .where(
      and(
        eq(games.groupId, groupId),
        upTo === undefined ? undefined : playedNoLaterThan(upTo),
      ),
    )
    .orderBy(...PLAY_ORDER.map((column) => asc(column)));
  if (gameRows.length === 0) return [];

  const lineUps = await db
    .select()
    .from(gamePlayers)
    .where(
      inArray(
        gamePlayers.gameId,
        gameRows.map((game) => game.id),
      ),
    );
  return gameRows.map((game) => ({
    id: game.id,
    players: lineUps
      .filter((row) => row.gameId === game.id)
      .map((row) => ({
        id: row.playerId,
        finalScore: row.finalScore,
        isWinner: row.playerId === game.winnerPlayerId,
      })),
  }));
}

async function storeFacts(
  db: Database,
  factsByGame: Map<string, StorylineFact[]>,
  gameIds: readonly string[],
) {
  const rows = gameIds.flatMap((gameId) =>
    (factsByGame.get(gameId) ?? []).map((fact, position) => ({
      gameId,
      position,
      ...storedFact(fact),
    })),
  );
  if (rows.length > 0) {
    await db.insert(gameStorylines).values(rows).onConflictDoNothing();
  }
}

async function storeStorylinesOf(
  tx: Transaction,
  groupId: string,
  gameId: string,
) {
  const history = await scoredHistoryOf(tx, groupId, gameId);
  await storeFacts(tx, factsOf(history), [gameId]);
}

async function storeMissingStorylinesOf(db: Database, groupId: string) {
  const missing = await db
    .select({ id: games.id })
    .from(games)
    .leftJoin(gameStorylines, eq(gameStorylines.gameId, games.id))
    .where(and(eq(games.groupId, groupId), isNull(gameStorylines.gameId)));
  if (missing.length === 0) return;
  const history = await scoredHistoryOf(db, groupId);
  await storeFacts(
    db,
    factsOf(history),
    missing.map((game) => game.id),
  );
}

async function numbersOf(db: Database, groupId: string) {
  const rows = await db
    .select({
      id: games.id,
      number:
        sql<number>`row_number() over (order by ${sql.join(PLAY_ORDER, sql`, `)})`.mapWith(
          Number,
        ),
    })
    .from(games)
    .where(eq(games.groupId, groupId));
  return new Map(rows.map((row) => [row.id, row.number]));
}

async function storiesOfGames(
  db: Database,
  group: Pick<Group, "id">,
  gameIds: readonly string[],
  groupPlayers: readonly DisplayedPlayer[],
): Promise<Map<string, GameStory>> {
  if (gameIds.length === 0) return new Map();
  const names = shortNames(groupPlayers.map((player) => player.name));
  const shortNameById = new Map(
    groupPlayers.map((player, index) => [player.id, names[index]!]),
  );
  const nameOf = (playerId: string) => shortNameById.get(playerId) ?? "?";

  const numbers = await numbersOf(db, group.id);
  const storylineRows = await db
    .select()
    .from(gameStorylines)
    .where(inArray(gameStorylines.gameId, [...gameIds]))
    .orderBy(asc(gameStorylines.gameId), asc(gameStorylines.position));

  return new Map(
    gameIds.map((id) => {
      const number = numbers.get(id);
      if (number === undefined) throw new Error("A listed Game has no number");
      const storylines: Storyline[] = storylineRows
        .filter((row) => row.gameId === id)
        .map((row) => tell(factFromStored(row), nameOf));
      return [id, { number, storylines }];
    }),
  );
}

export interface StoriedGame extends RecordedGame, GameStory {}

async function storiedGamesAmong(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
  filters: GameFilters,
): Promise<StoriedGame[]> {
  await storeMissingStorylinesOf(db, group.id);
  const groupPlayers = await listPlayersOf(db, profiles, group);
  const recorded = await gamesAmong(db, group, groupPlayers, filters);
  const stories = await storiesOfGames(
    db,
    group,
    recorded.map((game) => game.id),
    groupPlayers,
  );
  return recorded.map((game) => {
    const story = stories.get(game.id);
    if (!story) throw new Error("A listed Game has no story");
    return { ...game, ...story };
  });
}

export function listStoriedGamesOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
  filters: Omit<GameFilters, "gameId"> = {},
): Promise<StoriedGame[]> {
  return storiedGamesAmong(db, profiles, group, filters);
}

export async function findStoriedGameOf(
  db: Database,
  profiles: ProfileLookup,
  group: Pick<Group, "id" | "ownerUserId">,
  gameId: string,
): Promise<StoriedGame | null> {
  const [game] = await storiedGamesAmong(db, profiles, group, { gameId });
  return game ?? null;
}
