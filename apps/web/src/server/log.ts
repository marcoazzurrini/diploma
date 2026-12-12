import { createDb, logEntry, logGeneration } from "@diploma/db";
import { env } from "cloudflare:workers";
import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { Schema } from "effect";

/** One log entry on the wire: its id and its encoded bytes as base64. */
export const WireEntry = Schema.Struct({
  data: Schema.String,
  entryId: Schema.String,
});

/**
 * Entries a device uploads in one request, with the generation of the log
 * copy they come from. A device that sends none holds the first copy.
 */
export const PushBody = Schema.Struct({
  entries: Schema.Array(WireEntry).pipe(Schema.check(Schema.isMaxLength(500))),
  generation: Schema.optionalKey(Schema.Number),
});

export const PushReply = Schema.Struct({
  acks: Schema.Array(
    Schema.Struct({ entryId: Schema.String, sequence: Schema.Number })
  ),
});

/** The device's copy of the log is out of date. `generation` is the current one. */
export const StaleReply = Schema.Struct({ generation: Schema.Number });

export const PullReply = Schema.Struct({
  entries: Schema.Array(
    Schema.Struct({
      data: Schema.String,
      entryId: Schema.String,
      sequence: Schema.Number,
    })
  ),
  generation: Schema.Number,
});

/** The generation of a user's log. It is 0 until entries are first removed. */
const generationOf = async (userId: string): Promise<number> => {
  const [row] = await createDb(env.DB)
    .select({ generation: logGeneration.generation })
    .from(logGeneration)
    .where(eq(logGeneration.userId, userId));

  return row?.generation ?? 0;
};

/** Entries handed back per request. A device asks again until it has them all. */
const PAGE = 500;

/**
 * Stores the entries a device uploads. An entry the server already holds is
 * kept as it is, so uploading twice is harmless. Returns each entry's sequence.
 *
 * Entries from an out-of-date copy of the log are refused: they may be ones
 * the server removed, and storing them would bring them back.
 */
export const pushEntries = async (
  userId: string,
  { entries, generation = 0 }: typeof PushBody.Type
): Promise<typeof PushReply.Type | typeof StaleReply.Type> => {
  const current = await generationOf(userId);

  if (generation !== current) {
    return { generation: current };
  }

  if (entries.length === 0) {
    return { acks: [] };
  }

  const db = createDb(env.DB);

  await db
    .insert(logEntry)
    .values(
      entries.map((entry) => ({
        data: entry.data,
        entryId: entry.entryId,
        userId,
      }))
    )
    .onConflictDoNothing();

  const stored = await db
    .select({ entryId: logEntry.entryId, sequence: logEntry.sequence })
    .from(logEntry)
    .where(
      and(
        eq(logEntry.userId, userId),
        inArray(
          logEntry.entryId,
          entries.map((entry) => entry.entryId)
        )
      )
    );

  return { acks: stored };
};

/** The user's entries from a sequence on, oldest first. */
export const pullEntries = async (
  userId: string,
  fromSequence: number
): Promise<typeof PullReply.Type> => {
  const db = createDb(env.DB);

  const entries = await db
    .select({
      data: logEntry.data,
      entryId: logEntry.entryId,
      sequence: logEntry.sequence,
    })
    .from(logEntry)
    .where(
      and(eq(logEntry.userId, userId), gte(logEntry.sequence, fromSequence))
    )
    .orderBy(asc(logEntry.sequence))
    .limit(PAGE);

  return { entries, generation: await generationOf(userId) };
};
