import { Check, RubricPoint } from "@diploma/course-format";
import { Context, Data, Schema } from "effect";
import type { Effect } from "effect";

/** A known wrong idea the grader may recognise in an answer. */
export const KnownMisconception = Schema.Struct({
  description: Schema.String,
  id: Schema.String,
});

export type KnownMisconception = typeof KnownMisconception.Type;

/** One thing to judge: an item, or one step of a problem. */
export const Question = Schema.Struct({
  /** Wrong ideas of the question's topic. A verdict may name one of these and no other. */
  misconceptions: Schema.optionalKey(Schema.Array(KnownMisconception)),
  check: Schema.optionalKey(Check),
  expected: Schema.String,
  id: Schema.String,
  /** A long answer, such as an explanation, is too weak to self-mark. */
  long: Schema.Boolean,
  prompt: Schema.String,
  rubric: Schema.optionalKey(Schema.NonEmptyArray(RubricPoint)),
  /** Wrong answers that give a misconception away without asking a model. */
  traps: Schema.optionalKey(
    Schema.Array(
      Schema.Struct({ check: Check, misconceptionId: Schema.String })
    )
  ),
});

export type Question = typeof Question.Type;

/** Who decided: code, a language model, or the learner against a checklist. */
export const GradedBy = Schema.Literals(["code", "model", "self"]);

export type GradedBy = typeof GradedBy.Type;

/** The verdict on one answer, with the reason when a model gave one. */
export const Judgement = Schema.Struct({
  correct: Schema.Boolean,
  grader: GradedBy,
  /** A misconception this wrong answer points to. It is only a suspicion until a follow-up question confirms it. */
  misconceptionId: Schema.optionalKey(Schema.String),
  reason: Schema.optionalKey(Schema.String),
});

export type Judgement = typeof Judgement.Type;

/** The language model could not be reached, or did not answer in time. */
export class ModelUnavailable extends Data.TaggedError("ModelUnavailable")<{
  readonly reason: string;
}> {}

/**
 * Judges the answers that code cannot. One call covers every such answer of a
 * task, so a problem costs one request.
 */
export class ModelGrader extends Context.Service<
  ModelGrader,
  {
    readonly judge: (
      asked: readonly { readonly question: Question; readonly answer: string }[]
    ) => Effect.Effect<readonly Judgement[], ModelUnavailable>;
  }
>()("@diploma/grading/ModelGrader") {}
