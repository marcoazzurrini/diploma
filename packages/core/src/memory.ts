import { DefaultScheduler } from "ts-fsrs";

/** Longest gap between two reviews of one card, in days. */
export const MAX_INTERVAL_DAYS = 45;

/** Chance of recall the schedule aims for when a card comes due. */
export const DESIRED_RETENTION = 0.9;

/**
 * Builds the FSRS scheduler shared by every card. Fuzz is off so that
 * replaying the answer log always gives the same due dates.
 */
export const createMemoryScheduler = async () =>
  await DefaultScheduler({
    version: "FSRS-7",
    desiredRetention: DESIRED_RETENTION,
    enableFuzz: false,
    maximumInterval: MAX_INTERVAL_DAYS,
  });

export type MemoryScheduler = Awaited<ReturnType<typeof createMemoryScheduler>>;
