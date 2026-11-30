/**
 * Every number the learner model depends on, in one place. Published sources
 * give the structure of these methods but not their values, so the values here
 * are this app's own. The tests in `laws.test.ts` check them against simulated
 * students.
 */

/** Rating a skill topic starts with, before any answer. */
export const START_RATING = 2;

/** Rating at which a lesson is passed. Also the difficulty of a standard problem. */
export const LEARNED_RATING = 5;

/** Difficulty of a past exam problem. */
export const EXAM_LEVEL = 7;

/** Chance of success the app aims for when it picks a problem. */
export const TARGET_SUCCESS = 0.8;

/** A topic is exam-ready when its rating predicts this success at exam level. */
export const EXAM_READY_SUCCESS = 0.8;

/** A topic is mastered when it is exam-ready and its memory lasts this long. */
export const MASTERED_STABILITY_DAYS = 21;

/**
 * How far one surprising answer moves the rating. Large while the app knows
 * little about the learner on this topic, smaller as answers accumulate.
 * With the 1.0, 0.5 and 0.25 first planned, no simulated student reached
 * `LEARNED_RATING` within a lesson.
 */
export const STEP_SIZES = [
  { step: 3, untilAnswers: 5 },
  { step: 2, untilAnswers: 15 },
  { step: 1, untilAnswers: Number.POSITIVE_INFINITY },
] as const;

/** A lesson is passed only after this many correct problems in a row. */
export const LEARNED_STREAK = 2;

/** A lesson pauses after this many problems without being passed. */
export const LESSON_PROBLEM_LIMIT = 8;

/** After this many paused lessons the key prerequisites are reviewed first. */
export const LESSON_STOPS_BEFORE_REMEDIATION = 2;

/** This many failed reviews in a row send the topic back to its lesson. */
export const AGAINS_BEFORE_RELEARNING_LESSON = 2;

/** A skill review avoids the problems of this many previous reviews. */
export const RECENT_PROBLEMS = 3;

/** First interval of a topic passed in the placement test, in days. */
export const PLACEMENT_INTERVAL_DAYS = 3;

/** Encompassing weights below this give no implicit credit. */
export const MIN_CREDIT_WEIGHT = 0.25;

/** A topic takes no more than this many implicit reviews in a row. */
export const MAX_IMPLICIT_RUN = 2;

/** A topic with this many failures in its last reviews takes no implicit credit. */
export const CREDIT_BLOCKING_AGAINS = 2;
export const CREDIT_BLOCKING_WINDOW = 5;

/** Implicit credit is switched off for a topic that fails this audit. */
export const CREDIT_AUDIT_MIN_CASES = 5;
export const CREDIT_AUDIT_MIN_PASS_RATE = 0.8;

/** A failed topic makes the topics that contain it this strongly due at once. */
export const FAIL_PROPAGATION_WEIGHT = 0.5;

/** Before an exam, every card not seen within this many days is reviewed. */
export const FINAL_PASS_DAYS = 21;

/** Minutes one task takes, used until the log holds real timings. */
export const MINUTES = {
  explain: 3,
  lesson: 15,
  problem: 6,
  recall: 0.5,
} as const;

export const SESSION_LENGTHS = [5, 15, 30, 60] as const;

export type SessionLength = (typeof SESSION_LENGTHS)[number];

/** Sessions up to this length hold reviews only. */
export const REVIEW_ONLY_MINUTES = 5;

export const DAY_MS = 86_400_000;
