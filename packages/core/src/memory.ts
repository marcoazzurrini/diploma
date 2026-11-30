import { DefaultScheduler, Rating } from "ts-fsrs";

import { DAY_MS, PLACEMENT_INTERVAL_DAYS } from "./tuning.ts";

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
    desiredRetention: DESIRED_RETENTION,
    enableFuzz: false,
    maximumInterval: MAX_INTERVAL_DAYS,
    version: "FSRS-7",
  });

export type MemoryScheduler = Awaited<ReturnType<typeof createMemoryScheduler>>;

type Card = ReturnType<MemoryScheduler["newCard"]>;

/** The app asks for two ratings only: a wrong answer is Again, a right one Good. */
export type ReviewRating = "again" | "good";

/** Explicit reviews are answers. Implicit ones are credit from a containing topic. */
export type ReviewSource = "explicit" | "implicit" | "placement";

export interface ReviewRecord {
  readonly at: number;
  readonly rating: ReviewRating;
  readonly source: ReviewSource;
}

/** Memory of one knowledge item or one skill topic: its card and its history. */
export interface Memory {
  readonly card: Card;
  readonly reviews: readonly ReviewRecord[];
}

/** Records one review and returns the new memory. Creates the card if needed. */
export const reviewed = (
  scheduler: MemoryScheduler,
  memory: Memory | undefined,
  record: ReviewRecord
): Memory => {
  const now = new Date(record.at);
  const card = memory === undefined ? scheduler.newCard({ now }) : memory.card;
  const grade = record.rating === "good" ? Rating.Good : Rating.Again;

  return {
    card: { ...scheduler.review({ card, grade, now }).card, cardId: "card" },
    reviews: [...(memory === undefined ? [] : memory.reviews), record],
  };
};

/**
 * Memory of a topic passed in the placement test: counted as known, but due
 * again after a short first interval to catch a lucky answer.
 */
export const placed = (scheduler: MemoryScheduler, at: number): Memory => {
  const memory = reviewed(scheduler, undefined, {
    at,
    rating: "good",
    source: "placement",
  });

  return {
    ...memory,
    card: {
      ...memory.card,
      dueAt: new Date(at + PLACEMENT_INTERVAL_DAYS * DAY_MS),
      scheduledDays: PLACEMENT_INTERVAL_DAYS,
    },
  };
};

export const dueAt = (memory: Memory): number => memory.card.dueAt.getTime();

export const stabilityDays = (memory: Memory): number => memory.card.stability;

/** Chance that the card is recalled at `now`. */
export const recallChance = (
  scheduler: MemoryScheduler,
  memory: Memory,
  now: number
): number => {
  const last = memory.card.lastReviewAt;

  if (last === null) {
    return 0;
  }

  const elapsedDays = Math.max(0, (now - last.getTime()) / DAY_MS);

  return scheduler.model.forgettingCurve(memory.card, elapsedDays);
};

export const lastReview = (memory: Memory): ReviewRecord | undefined =>
  memory.reviews.at(-1);

export const lastExplicitReview = (memory: Memory): ReviewRecord | undefined =>
  memory.reviews.findLast((review) => review.source !== "implicit");
