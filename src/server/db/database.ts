import { type PgDatabase, type PgQueryResultHKT } from "drizzle-orm/pg-core";

import type * as schema from "./schema";

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
