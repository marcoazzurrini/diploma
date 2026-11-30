import {
  EXAM_LEVEL,
  EXAM_READY_SUCCESS,
  LEARNED_RATING,
  STEP_SIZES,
  TARGET_SUCCESS,
} from "./tuning.ts";

const clamp = (value: number) => Math.min(10, Math.max(0, value));

/**
 * Chance that a learner with this rating solves a problem of this difficulty.
 * It is 50% when the two are equal. With `choices` options to pick from, it
 * never falls below a blind guess.
 */
export const predictedSuccess = (
  rating: number,
  difficulty: number,
  choices = 0
): number => {
  const guess = choices > 1 ? 1 / choices : 0;
  const skill = 1 / (1 + Math.exp(difficulty - rating));

  return guess + (1 - guess) * skill;
};

/** Step size for the next answer on a topic that has had `answers` so far. */
export const stepSize = (answers: number): number => {
  const tier = STEP_SIZES.find((entry) => answers < entry.untilAnswers);

  return tier === undefined ? 1 : tier.step;
};

/**
 * New rating after one result. `score` is 1 for right, 0 for wrong, or the
 * share of right steps. The rating moves by the surprise: the gap between the
 * score and the chance the old rating predicted.
 */
export const updatedRating = (
  rating: number,
  answers: number,
  difficulty: number,
  score: number
): number =>
  clamp(
    rating + stepSize(answers) * (score - predictedSuccess(rating, difficulty))
  );

/** Difficulty at which this rating predicts the target chance of success. */
export const fittingDifficulty = (
  rating: number,
  target = TARGET_SUCCESS
): number => rating - Math.log(target / (1 - target));

export const isLearnedRating = (rating: number): boolean =>
  rating >= LEARNED_RATING;

export const isExamReadyRating = (rating: number): boolean =>
  predictedSuccess(rating, EXAM_LEVEL) >= EXAM_READY_SUCCESS;
