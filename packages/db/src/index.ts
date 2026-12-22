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

// A single conditional write prevents concurrent requests from spending the
// same remaining allowance. Failed provider calls still consume a reservation.
const reservation = (table: "speech_usage" | "grading_usage") => `
  INSERT INTO ${table}(user_id, day, requests) VALUES (?, unixepoch()/86400, 1)
  ON CONFLICT(user_id) DO UPDATE SET
    day = excluded.day,
    requests = CASE WHEN day = excluded.day THEN requests + 1 ELSE 1 END
  WHERE day <> excluded.day OR requests < ?
  RETURNING requests`;

export const reserveGradingRequest = reservation("grading_usage");
export const reserveSpeechRequest = reservation("speech_usage");
