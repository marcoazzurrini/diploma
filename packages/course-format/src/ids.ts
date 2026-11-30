import { Schema } from "effect";

export const CourseId = Schema.NonEmptyString.pipe(Schema.brand("CourseId"));

export type CourseId = typeof CourseId.Type;

export const TopicId = Schema.NonEmptyString.pipe(Schema.brand("TopicId"));

export type TopicId = typeof TopicId.Type;

/** A knowledge item: one fact, definition or explanation prompt. */
export const ItemId = Schema.NonEmptyString.pipe(Schema.brand("ItemId"));

export type ItemId = typeof ItemId.Type;

export const ProblemId = Schema.NonEmptyString.pipe(Schema.brand("ProblemId"));

export type ProblemId = typeof ProblemId.Type;

export const StepId = Schema.NonEmptyString.pipe(Schema.brand("StepId"));

export type StepId = typeof StepId.Type;

export const MisconceptionId = Schema.NonEmptyString.pipe(
  Schema.brand("MisconceptionId")
);

export type MisconceptionId = typeof MisconceptionId.Type;

export const ExamId = Schema.NonEmptyString.pipe(Schema.brand("ExamId"));

export type ExamId = typeof ExamId.Type;
