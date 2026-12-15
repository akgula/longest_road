import { type DrizzleConfig } from "drizzle-orm";
import { type PgDatabase, type PgQueryResultHKT } from "drizzle-orm/pg-core";

import * as schema from "./schema";

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export const databaseOptions: DrizzleConfig<typeof schema> = {
  schema,
  casing: "snake_case",
};
