import "server-only";

import { cache } from "react";

import { createTRPCContext } from "~/server/api/context";
import { createCaller } from "~/server/api/root";

export const api = createCaller(cache(createTRPCContext));
