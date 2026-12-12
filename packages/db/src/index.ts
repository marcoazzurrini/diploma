import { drizzle } from "drizzle-orm/d1";

import {
  account,
  passkey,
  session,
  user,
  verification,
} from "./auth-schema.ts";
import { logEntry, logGeneration } from "./log-schema.ts";

export const schema = {
  account,
  logEntry,
  logGeneration,
  passkey,
  session,
  user,
  verification,
};

/** The Drizzle handle over the Worker's D1 database. */
export const createDb = (d1: Parameters<typeof drizzle>[0]) =>
  drizzle(d1, { schema });

export type Db = ReturnType<typeof createDb>;

export {
  account,
  passkey,
  session,
  user,
  verification,
} from "./auth-schema.ts";

export { logEntry, logGeneration } from "./log-schema.ts";
