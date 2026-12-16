import { randomBytes } from "node:crypto";

import { and, eq, isNull } from "drizzle-orm";

import { shortNames } from "~/lib/short-names";
import { type Database } from "~/server/db/database";
import { groups, invites, players } from "~/server/db/schema";
import { recordVisit } from "~/server/domain/landing";
import { RuleViolation } from "~/server/domain/rule-violation";
import { type DisplayedPlayer, displayedGuest } from "~/server/domain/player";
import { gameCountsOf, type GameCounts } from "~/server/domain/stats";
import {
  type ProfileLookup,
  UNNAMED_PLAYER,
} from "~/server/profiles/profile-lookup";

const TOKEN_BYTES = 16;
const MEMBERSHIP_CONSTRAINT = "player_group_user_unique";

export interface JoinedGroup {
  state: "joined";
  groupId: string;
  groupName: string;
  guestName: string;
  games: number;
}

export interface NoLongerValid {
  state: "invalid";
  groupName: string | null;
}

export interface AlreadyMember {
  state: "alreadyMember";
  groupId: string;
  groupName: string;
  guestName: string;
  memberName: string;
}

export type InviteOutcome = JoinedGroup | NoLongerValid | AlreadyMember;

export interface OpenInvite extends GameCounts {
  state: "open";
  groupName: string;
  invitedBy: string | null;
  guest: DisplayedPlayer;
  viewerName: string | null;
}

export type InviteView = InviteOutcome | OpenInvite;

function generateToken() {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

const isLive = and(isNull(invites.replacedAt), isNull(invites.acceptedAt));

async function guestOf(db: Database, groupId: string, playerId: string) {
  const [guest] = await db
    .select()
    .from(players)
    .where(
      and(
        eq(players.id, playerId),
        eq(players.groupId, groupId),
        isNull(players.userId),
      ),
    );
  if (!guest)
    throw new RuleViolation("Only a Guest of the Group can be invited.");
  return guest;
}

export interface GuestInvite {
  groupId: string;
  playerId: string;
  createdByUserId: string;
}

export async function inviteLinkFor(
  db: Database,
  { groupId, playerId, createdByUserId }: GuestInvite,
) {
  await guestOf(db, groupId, playerId);
  const [live] = await db
    .select({ token: invites.token })
    .from(invites)
    .where(and(eq(invites.playerId, playerId), isLive));
  if (live) return live;

  const [created] = await db
    .insert(invites)
    .values({ token: generateToken(), groupId, playerId, createdByUserId })
    .onConflictDoNothing()
    .returning({ token: invites.token });
  if (created) return created;
  return inviteLinkFor(db, { groupId, playerId, createdByUserId });
}

export async function renewInviteLink(
  db: Database,
  { groupId, playerId, createdByUserId }: GuestInvite,
) {
  await guestOf(db, groupId, playerId);
  return db.transaction(async (tx) => {
    await tx
      .update(invites)
      .set({ replacedAt: new Date() })
      .where(and(eq(invites.playerId, playerId), isLive));
    const [created] = await tx
      .insert(invites)
      .values({ token: generateToken(), groupId, playerId, createdByUserId })
      .returning({ token: invites.token });
    if (!created) throw new Error("Inserting an Invite returned no row");
    return created;
  });
}

async function profileNameOf(profiles: ProfileLookup, userId: string) {
  return (
    (await profiles.getProfiles([userId])).get(userId)?.name ?? UNNAMED_PLAYER
  );
}

export async function shortProfileNameOf(
  profiles: ProfileLookup,
  userId: string,
) {
  const name = await profileNameOf(profiles, userId);
  return shortNames([name])[0] ?? name;
}

async function findInvite(db: Database, token: string, { lock = false } = {}) {
  const query = db
    .select({ invite: invites, group: groups, guest: players })
    .from(invites)
    .innerJoin(groups, eq(groups.id, invites.groupId))
    .innerJoin(players, eq(players.id, invites.playerId))
    .where(eq(invites.token, token));
  const [found] = await (lock ? query.for("update") : query);
  return found;
}

type FoundInvite = NonNullable<Awaited<ReturnType<typeof findInvite>>>;

async function outcomeWithoutClaim(
  db: Database,
  profiles: ProfileLookup,
  { invite, group, guest }: FoundInvite,
  userId: string | null,
): Promise<InviteOutcome | null> {
  if (userId !== null && invite.acceptedByUserId === userId) {
    return joinedOutcome(db, { group, guest });
  }
  if (invite.acceptedAt !== null || invite.replacedAt !== null) {
    return { state: "invalid", groupName: group.name };
  }
  if (userId === null) return null;

  const [membership] = await db
    .select({ id: players.id })
    .from(players)
    .where(and(eq(players.groupId, group.id), eq(players.userId, userId)));
  if (!membership) return null;
  return {
    state: "alreadyMember",
    groupId: group.id,
    groupName: group.name,
    guestName: guest.guestName ?? UNNAMED_PLAYER,
    memberName: await profileNameOf(profiles, userId),
  };
}

async function joinedOutcome(
  db: Database,
  { group, guest }: Pick<FoundInvite, "group" | "guest">,
): Promise<JoinedGroup> {
  return {
    state: "joined",
    groupId: group.id,
    groupName: group.name,
    guestName: guest.guestName ?? UNNAMED_PLAYER,
    games: (await gameCountsOf(db, group.id, guest.id)).games,
  };
}

async function invitedByOf(
  db: Database,
  profiles: ProfileLookup,
  { invite }: FoundInvite,
) {
  const [inviter] = await db
    .select({ id: players.id })
    .from(players)
    .where(
      and(
        eq(players.groupId, invite.groupId),
        eq(players.userId, invite.createdByUserId),
      ),
    );
  if (!inviter) return null;
  return shortProfileNameOf(profiles, invite.createdByUserId);
}

export async function lookUpInvite(
  db: Database,
  profiles: ProfileLookup,
  { token, userId }: { token: string; userId: string | null },
): Promise<InviteView> {
  const found = await findInvite(db, token);
  if (!found) return { state: "invalid", groupName: null };

  const settled = await outcomeWithoutClaim(db, profiles, found, userId);
  if (settled) return settled;

  const { group, guest } = found;
  return {
    state: "open",
    groupName: group.name,
    invitedBy: await invitedByOf(db, profiles, found),
    guest: displayedGuest(guest),
    ...(await gameCountsOf(db, group.id, guest.id)),
    viewerName: userId === null ? null : await profileNameOf(profiles, userId),
  };
}

function isDuplicateMembership(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (
    "constraint_name" in error &&
    error.constraint_name === MEMBERSHIP_CONSTRAINT
  ) {
    return true;
  }
  if ("constraint" in error && error.constraint === MEMBERSHIP_CONSTRAINT) {
    return true;
  }
  return isDuplicateMembership(error.cause);
}

export async function acceptInvite(
  db: Database,
  profiles: ProfileLookup,
  claim: { token: string; userId: string },
): Promise<InviteOutcome> {
  try {
    return await claimThroughInvite(db, profiles, claim);
  } catch (error) {
    if (!isDuplicateMembership(error)) throw error;
    return claimThroughInvite(db, profiles, claim);
  }
}

async function claimThroughInvite(
  db: Database,
  profiles: ProfileLookup,
  { token, userId }: { token: string; userId: string },
): Promise<InviteOutcome> {
  const outcome = await db.transaction(async (tx): Promise<InviteOutcome> => {
    const found = await findInvite(tx, token, { lock: true });
    if (!found) return { state: "invalid", groupName: null };

    const settled = await outcomeWithoutClaim(tx, profiles, found, userId);
    if (settled) return settled;

    await tx
      .update(players)
      .set({ userId, role: "member" })
      .where(eq(players.id, found.guest.id));
    await tx
      .update(invites)
      .set({ acceptedByUserId: userId, acceptedAt: new Date() })
      .where(eq(invites.id, found.invite.id));
    return joinedOutcome(tx, found);
  });

  if (outcome.state === "joined") {
    await recordVisit(db, { userId, groupId: outcome.groupId });
  }
  return outcome;
}
