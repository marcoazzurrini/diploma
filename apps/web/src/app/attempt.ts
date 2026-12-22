import { AnswerId } from "@diploma/core";
import type { LearnerEvent } from "@diploma/core";
import type {
  RoundResult,
  Activity,
  SessionProgress,
  Verdict,
} from "@diploma/flows";
import { isRight } from "@diploma/flows";

import { curriculum } from "./courses.ts";
import { eventsOf } from "./session-events.ts";

type Attempt = NonNullable<SessionProgress["attempt"]>;

/** Commit the first grade once. Reopening its feedback can only add overrides. */
export const checkpoint = (
  activity: Activity,
  previous: Attempt | undefined,
  verdict: Verdict,
  now: number
): { attempt: Attempt; events: LearnerEvent[] } | undefined => {
  if (activity._tag !== "Card" && activity._tag !== "Problem") {
    return undefined;
  }

  const topic = curriculum.topics.get(activity.topicId);

  const problem =
    activity._tag === "Problem" && topic?.kind === "skill"
      ? topic.problems.find((entry) => entry.id === activity.problemId)
      : undefined;

  const id = previous?.id ?? AnswerId.make(crypto.randomUUID());

  const attempt: Attempt = problem
    ? { id, verdict, problemId: problem.id }
    : { id, verdict };

  const events: LearnerEvent[] = [];

  if (!previous) {
    const initial = eventsOf(
      activity,
      problem,
      { _tag: "Graded", ...verdict },
      now,
      id
    );

    events.push(
      ...initial.filter(
        (event) =>
          event._tag === "ItemAnswered" || event._tag === "ProblemAnswered"
      )
    );
  }

  for (const [index, slot] of verdict.slots.entries()) {
    if (
      (previous?.verdict.slots[index]?.overruled ?? false) !== slot.overruled
    ) {
      const change = {
        _tag: "VerdictOverruled" as const,
        answerId: id,
        courseId: activity.courseId,
        at: now,
        correct: isRight(slot),
      };

      const step = problem?.steps[index];
      events.push(step ? { ...change, stepId: step.id } : change);
    }
  }

  return { attempt, events };
};

export const resultFor = (
  activity: Activity,
  attempt: Attempt | undefined,
  assisted = false
): RoundResult | undefined => {
  if (activity._tag !== "Problem" && activity._tag !== "Card") {
    return undefined;
  }

  const topic = curriculum.topics.get(activity.topicId);

  const item =
    activity._tag === "Card" && topic?.kind === "knowledge"
      ? topic.items.find((entry) => entry.id === activity.itemId)
      : undefined;

  let label = topic?.title ?? "Esercizio";

  if (item) {
    label = item.kind === "recall" ? item.answer : item.prompt;
  }

  if (!attempt) {
    return { label, outcome: "postponed" };
  }

  if (attempt.verdict.slots.every(isRight)) {
    return { label, outcome: "independent" };
  }

  return { label, outcome: assisted ? "assisted" : "retry" };
};

// Use explicit work on this item only. A pause or a slow answer says nothing
// about what the learner understands.
export const previousAnswer = (
  events: readonly LearnerEvent[],
  itemId: string,
  currentId?: string
): boolean | undefined => {
  const past = events.findLast(
    (event) =>
      event._tag === "ItemAnswered" &&
      event.itemId === itemId &&
      event.answerId !== currentId
  );

  if (past?._tag !== "ItemAnswered") {
    return undefined;
  }

  const correction = events.findLast(
    (event) =>
      event._tag === "VerdictOverruled" && event.answerId === past.answerId
  );

  return correction?._tag === "VerdictOverruled"
    ? correction.correct
    : past.correct;
};

export const needsReview = (
  event: LearnerEvent,
  events: readonly LearnerEvent[]
) => {
  if (event._tag !== "ItemAnswered" && event._tag !== "ProblemAnswered") {
    return false;
  }

  const correct = (initial: boolean, stepId?: string) => {
    const change = events.findLast(
      (entry) =>
        entry._tag === "VerdictOverruled" &&
        entry.answerId === event.answerId &&
        entry.stepId === stepId
    );

    return change?._tag === "VerdictOverruled" ? change.correct : initial;
  };

  return event._tag === "ItemAnswered"
    ? !correct(event.correct)
    : event.steps.some((step) => !correct(step.correct, step.stepId));
};
