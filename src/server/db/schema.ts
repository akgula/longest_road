import { check, pgEnum, pgTable, unique } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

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
