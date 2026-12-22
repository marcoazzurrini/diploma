import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

import { user } from "./auth-schema.ts";

/**
 * One entry of a learner's answer log, as the browser encoded it. The server
 * never reads inside it: it only keeps entries and hands them back in order.
 */
export const logEntry = sqliteTable(
  "log_entry",
  {
    /** The encoded entry, as base64. */
    data: text("data").notNull(),
    /** The entry's own id, as the browser's event log made it. */
    entryId: text("entry_id").notNull(),
    /** Order of arrival. A device asks for everything from a sequence on. */
    sequence: integer("sequence").primaryKey({ autoIncrement: true }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("log_entry_user_entry_idx").on(table.userId, table.entryId),
    index("log_entry_user_sequence_idx").on(table.userId, table.sequence),
  ]
);

/**
 * Which copy of a learner's log is current. The number goes up when entries
 * are removed on the server. A browser that holds an older number throws its
 * own copy away and reads the log again, so the server always has the last word.
 */
export const logGeneration = sqliteTable("log_generation", {
  generation: integer("generation").notNull(),
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
});

/** One rolling UTC day per account, reserved atomically before paid requests. */
export const gradingUsage = sqliteTable("grading_usage", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  day: integer("day").notNull(),
  requests: integer("requests").notNull(),
});

export const speechUsage = sqliteTable("speech_usage", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  day: integer("day").notNull(),
  requests: integer("requests").notNull(),
});
