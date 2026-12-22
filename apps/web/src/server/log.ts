import { createDb, logEntry } from "@diploma/db";
import { env } from "cloudflare:workers";
import { and, asc, eq, gte, inArray } from "drizzle-orm";

import type { PushBody, PushReply, PullReply } from "../app/log-contract.ts";

const PAGE = 100;

export const pushEntries = async (
  userId: string,
  { entries }: typeof PushBody.Type
): Promise<typeof PushReply.Type> => {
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

  return { entries };
};
