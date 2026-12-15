import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "~/env";
import { databaseOptions } from "./database";

declare global {
  var postgresConnection: postgres.Sql | undefined;
}

const conn = globalThis.postgresConnection ?? postgres(env.DATABASE_URL);
if (env.NODE_ENV !== "production") globalThis.postgresConnection = conn;

export const db = drizzle(conn, databaseOptions);
