import {
  CourseId,
  Difficulty,
  ItemId,
  MisconceptionId,
  ProblemId,
  StepId,
  TopicId,
} from "@diploma/course-format";
import { Schema } from "effect";

/** Identifies one answer, so a later event can correct it. */
export const AnswerId = Schema.NonEmptyString.pipe(Schema.brand("AnswerId"));

export type AnswerId = typeof AnswerId.Type;

/** Moment of an event, in milliseconds since 1970. */
export const Instant = Schema.Finite;

/** Who decided that an answer was right or wrong. */
export const Grader = Schema.Literals(["code", "model", "self"]);

export type Grader = typeof Grader.Type;

/**
 * Result of one graded step. It carries the step's topic, weight and
 * difficulty, so the log can be replayed after the course content changes.
 */
export const StepOutcome = Schema.Struct({
  core: Schema.Boolean,
  correct: Schema.Boolean,
  difficulty: Difficulty,
  stepId: StepId,
  topicId: TopicId,
});

export type StepOutcome = typeof StepOutcome.Type;

const base = { at: Instant, courseId: CourseId };

/** The lesson of a knowledge topic was read to the end. */
export const LessonRead = Schema.TaggedStruct("LessonRead", {
  ...base,
  topicId: TopicId,
});

/** A knowledge item was answered. "Non lo so" is a wrong answer. */
export const ItemAnswered = Schema.TaggedStruct("ItemAnswered", {
  ...base,
  answerId: AnswerId,
  correct: Schema.Boolean,
  grader: Grader,
  itemId: ItemId,
  topicId: TopicId,
});

export type ItemAnswered = typeof ItemAnswered.Type;

/** A problem of a skill topic was answered, in its lesson or as a review. */
export const ProblemAnswered = Schema.TaggedStruct("ProblemAnswered", {
  ...base,
  answerId: AnswerId,
  grader: Grader,
  mode: Schema.Literals(["lesson", "review"]),
  problemId: ProblemId,
  steps: Schema.NonEmptyArray(StepOutcome),
  topicId: TopicId,
});

export type ProblemAnswered = typeof ProblemAnswered.Type;

/**
 * The user overruled a verdict. Without `stepId` it corrects an item answer;
 * with it, one step of a problem. The latest override of a step wins.
 */
export const VerdictOverruled = Schema.TaggedStruct("VerdictOverruled", {
  ...base,
  answerId: AnswerId,
  correct: Schema.Boolean,
  stepId: Schema.optionalKey(StepId),
});

/** The user reported an item or problem as wrong. Its answers stop counting. */
export const ContentSuspended = Schema.TaggedStruct("ContentSuspended", {
  ...base,
  contentId: Schema.Union([ItemId, ProblemId]),
});

/** One question of a placement test was answered. "Non lo so" is a fail. */
export const PlacementAnswered = Schema.TaggedStruct("PlacementAnswered", {
  ...base,
  passed: Schema.Boolean,
  topicId: TopicId,
});

/**
 * A wrong answer pointed to a known misconception. It is only a suspicion: one
 * match proves nothing until a follow-up question confirms it.
 */
export const MisconceptionSuspected = Schema.TaggedStruct(
  "MisconceptionSuspected",
  { ...base, misconceptionId: MisconceptionId, topicId: TopicId }
);

/** The follow-up question of a misconception was answered. */
export const DiagnosticAnswered = Schema.TaggedStruct("DiagnosticAnswered", {
  ...base,
  correct: Schema.Boolean,
  misconceptionId: MisconceptionId,
  topicId: TopicId,
});

/** The latest placement answer of a course was taken back, to answer it again. */
export const PlacementRetracted = Schema.TaggedStruct(
  "PlacementRetracted",
  base
);

/** A placement test ended. `known` lists the topics passed or inferred known. */
export const PlacementCompleted = Schema.TaggedStruct("PlacementCompleted", {
  ...base,
  known: Schema.Array(TopicId),
});

/** A session ended after this many minutes of study in one course. */
export const StudyTimeLogged = Schema.TaggedStruct("StudyTimeLogged", {
  ...base,
  minutes: Schema.Finite,
});

/** Everything the answer log can hold. Learner state is rebuilt from these. */
export const LearnerEvent = Schema.Union([
  LessonRead,
  ItemAnswered,
  ProblemAnswered,
  VerdictOverruled,
  ContentSuspended,
  MisconceptionSuspected,
  DiagnosticAnswered,
  PlacementAnswered,
  PlacementRetracted,
  PlacementCompleted,
  StudyTimeLogged,
]).pipe(Schema.toTaggedUnion("_tag"));

export type LearnerEvent = typeof LearnerEvent.Type;
