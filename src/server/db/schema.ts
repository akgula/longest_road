import {
  check,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

import { type StorylineKind } from "~/lib/storylines";

export const memberRole = pgEnum("member_role", ["admin", "member"]);

export const groups = pgTable("group", (d) => ({
  id: d.uuid().primaryKey().defaultRandom(),
  name: d.text().notNull(),
  ownerUserId: d.text().notNull(),
  publicSlug: d.text().notNull().unique(),
  createdAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
}));

export const players = pgTable(
  "player",
  (d) => ({
    id: d.uuid().primaryKey().defaultRandom(),
    groupId: d
      .uuid()
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    userId: d.text(),
    guestName: d.text(),
    role: memberRole(),
    createdAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
  }),
  (t) => [
    unique("player_group_user_unique").on(t.groupId, t.userId),
    check(
      "player_is_guest_or_member",
      sql`(${t.userId} is null and ${t.role} is null and ${t.guestName} is not null) or (${t.userId} is not null and ${t.role} is not null)`,
    ),
  ],
);

export const people = pgTable("person", (d) => ({
  userId: d.text().primaryKey(),
  lastVisitedGroupId: d
    .uuid()
    .references(() => groups.id, { onDelete: "set null" }),
  createdAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
}));

export const games = pgTable(
  "game",
  (d) => ({
    id: d.uuid().primaryKey().defaultRandom(),
    groupId: d
      .uuid()
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    playedOn: d.date({ mode: "string" }).notNull(),
    winnerPlayerId: d
      .uuid()
      .notNull()
      .references(() => players.id),
    recordedByUserId: d.text().notNull(),
    createdAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
  }),
  (t) => [index("game_group_played_on_idx").on(t.groupId, t.playedOn)],
);

export const gamePlayers = pgTable(
  "game_player",
  (d) => ({
    gameId: d
      .uuid()
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    playerId: d
      .uuid()
      .notNull()
      .references(() => players.id),
    finalScore: d.integer(),
  }),
  (t) => [
    primaryKey({ columns: [t.gameId, t.playerId] }),
    check("game_player_final_score_not_negative", sql`${t.finalScore} >= 0`),
  ],
);

export const gameStorylines = pgTable(
  "game_storyline",
  (d) => ({
    gameId: d
      .uuid()
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    position: d.integer().notNull(),
    kind: d.text().$type<StorylineKind>().notNull(),
    playerId: d.uuid().references(() => players.id),
    count: d.integer(),
  }),
  (t) => [primaryKey({ columns: [t.gameId, t.position] })],
);

export const invites = pgTable(
  "invite",
  (d) => ({
    id: d.uuid().primaryKey().defaultRandom(),
    token: d.text().notNull().unique(),
    groupId: d
      .uuid()
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    playerId: d
      .uuid()
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    createdByUserId: d.text().notNull(),
    createdAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
    replacedAt: d.timestamp({ withTimezone: true }),
    acceptedByUserId: d.text(),
    acceptedAt: d.timestamp({ withTimezone: true }),
  }),
  (t) => [
    uniqueIndex("invite_one_live_per_player")
      .on(t.playerId)
      .where(sql`${t.replacedAt} is null and ${t.acceptedAt} is null`),
  ],
);
