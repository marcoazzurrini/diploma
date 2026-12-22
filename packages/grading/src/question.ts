import { AnswerForm, Check, RubricPoint } from "@diploma/course-format";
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
  /** How the answer is written, when its check does not say so. */
  form: Schema.optionalKey(AnswerForm),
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

/** The checks that fix how the answer is written. */
const FORMS = {
  Diagram: "diagram",
  Formula: "formula",
  Php: "php",
  Sql: "sql",
} as const;

/** How the answer to a question is written: typed text, a formula, code or a diagram. */
export const formOf = (question: Question): AnswerForm | "formula" | "text" => {
  const tag = question.check?._tag;

  return tag === undefined || tag === "Exact" || tag === "Numeric"
    ? (question.form ?? "text")
    : FORMS[tag];
};

/** Who decided: code, a language model, or the learner against a checklist. */
export const GradedBy = Schema.Literals(["code", "model", "self"]);

export type GradedBy = typeof GradedBy.Type;

/** The verdict on one answer, with the reason when a model gave one. */
export const Criterion = Schema.Struct({
  id: Schema.String,
  status: Schema.Literals(["present", "missing", "contradicted", "unclear"]),
});

export const Judgement = Schema.Struct({
  criteria: Schema.optionalKey(Schema.Array(Criterion)),
  followUp: Schema.optionalKey(Schema.String),
  correct: Schema.Boolean,
  grader: GradedBy,
  /** A misconception this wrong answer points to. It is only a suspicion until a follow-up question confirms it. */
  misconceptionId: Schema.optionalKey(Schema.String),
  reason: Schema.optionalKey(Schema.String),
});

export type Judgement = typeof Judgement.Type;

/** A check that has to run the answer. */
export type RunnableCheck = Extract<Check, { _tag: "Php" | "Sql" }>;

export const isRunnable = (check: Check | undefined): check is RunnableCheck =>
  check?._tag === "Php" || check?._tag === "Sql";

/** The engine that runs code could not be loaded. */
export class RunnerUnavailable extends Data.TaggedError("RunnerUnavailable")<{
  readonly reason: string;
}> {}

/** Judges an answer by running it, away from the page it was typed in. */
export class CodeRunner extends Context.Service<
  CodeRunner,
  {
    readonly judge: (
      check: RunnableCheck,
      answer: string
    ) => Effect.Effect<Judgement, RunnerUnavailable>;
  }
>()("@diploma/grading/CodeRunner") {}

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
