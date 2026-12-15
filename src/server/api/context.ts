import "server-only";

import { auth } from "@clerk/nextjs/server";

import { type Context } from "~/server/api/trpc";
import { db } from "~/server/db";
import { clerkProfileLookup } from "~/server/profiles/clerk-profile-lookup";

export async function createTRPCContext(): Promise<Context> {
  const { userId } = await auth();
  return { db, userId, profiles: clerkProfileLookup };
}
