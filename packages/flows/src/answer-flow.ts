import {
  CodeRunner,
  inspect,
  isRunnable,
  Judgement,
  ModelGrader,
  Question,
  runCheck,
} from "@diploma/grading";
import { createEffectLogic, setupEffect } from "@xstate/effect";
import { Effect, Schema } from "effect";

/** How long the language model may take before the learner marks the answer. */
export const MODEL_TIMEOUT_MS = 10_000;

const Slot = Schema.Struct({
  answer: Schema.String,
  /** Missing while nobody has judged the answer yet. */
  judgement: Schema.optionalKey(Judgement),
  /** The learner overruled the verdict. */
  overruled: Schema.Boolean,
  question: Question,
});

type Slot = typeof Slot.Type;

export const Verdict = Schema.Struct({
  /** The learner reported the question itself as wrong. */
  reported: Schema.Boolean,
  slots: Schema.Array(Slot),
});

/** What a finished task hands back to the session. */
export const FlowOutput = Schema.Union([
  Schema.TaggedStruct("Graded", {
    reported: Schema.Boolean,
    slots: Schema.Array(Slot),
  }),
  Schema.TaggedStruct("Postponed", {}),
]);

export type FlowOutput = typeof FlowOutput.Type;

export type Verdict = typeof Verdict.Type;

/** Whether an answer finally counts as right, after any override. */
export const isRight = (slot: Slot): boolean =>
  slot.judgement !== undefined && slot.judgement.correct !== slot.overruled;

/** The misconception a wrong answer gives away, when it walks into one of the question's traps. */
const trapped = (question: Question, answer: string): string | undefined =>
  question.traps?.find((trap) => runCheck(trap.check, answer) === "right")
    ?.misconceptionId;

const judgeByCode = (
  question: Question,
  answer: string
): Judgement | undefined => {
  const { reason, result } = inspect(question.check, answer);

  if (result === "undecided") {
    return undefined;
  }

  const misconceptionId =
    result === "wrong" ? trapped(question, answer) : undefined;

  const base: Judgement = { correct: result === "right", grader: "code" };
  const judgement = reason === undefined ? base : { ...base, reason };

  return misconceptionId === undefined
    ? judgement
    : { ...judgement, misconceptionId };
};

const undecided = (slots: readonly Slot[]) =>
  slots.filter((slot) => slot.judgement === undefined);

/** The answers that can be judged by running them. */
const runnable = (slots: readonly Slot[]) =>
  undecided(slots).filter((slot) => isRunnable(slot.question.check));

/** Puts new judgements into the slots `asked` picked, in the same order. */
const judged = (
  slots: readonly Slot[],
  asked: readonly Slot[],
  judgements: readonly Judgement[]
): readonly Slot[] =>
  slots.map((slot): Slot => {
    const judgement = judgements[asked.indexOf(slot)];

    return judgement === undefined ? slot : { ...slot, judgement };
  });

/** Runs every answer written in code, one after the other. */
const runCode = createEffectLogic({
  effect: ({ input }) =>
    CodeRunner.use((runner) =>
      Effect.all(
        input.asked.map((slot) =>
          isRunnable(slot.question.check)
            ? runner.judge(slot.question.check, slot.answer)
            : Effect.die("not code")
        )
      )
    ),
  schemas: {
    input: Schema.Struct({ asked: Schema.Array(Slot) }),
    output: Schema.Array(Judgement),
  },
});

/** Asks the language model about every answer code could not judge. */
const askModel = createEffectLogic({
  effect: ({ input }) =>
    ModelGrader.use((grader) =>
      grader.judge(
        input.asked.map((slot) => ({
          answer: slot.answer,
          question: slot.question,
        }))
      )
    ),
  schemas: {
    input: Schema.Struct({ asked: Schema.Array(Slot) }),
    output: Schema.Array(Judgement),
  },
});

/** Where an answer goes once every check so far has had its say. */
const unjudgedTarget = (slots: readonly Slot[]) =>
  undecided(slots).length > 0 ? ("grading" as const) : ("verdict" as const);

/**
 * One task from answer to verdict. Code checks run first, and an answer that is
 * code itself is run. What they cannot decide goes to the language model; if it is silent for ten seconds, a short
 * answer is marked by the learner and a long one is postponed.
 */
export const answerFlow = setupEffect({
  actors: { askModel, runCode },
  schemas: {
    context: Verdict,
    events: {
      RESTORE: Verdict,
      CONFIRM: Schema.Struct({ answers: Schema.Array(Schema.String) }),
      CONTEST: Schema.Struct({ index: Schema.Number }),
      CONTINUE: Schema.Struct({}),
      GIVE_UP: Schema.Struct({}),
      MARK: Schema.Struct({ marks: Schema.Array(Schema.Boolean) }),
      REPORT: Schema.Struct({}),
    },
    input: Schema.Struct({ questions: Schema.Array(Question) }),
    output: FlowOutput,
  },
}).createMachine({
  context: ({ input }) => ({
    reported: false,
    slots: input.questions.map((question) => ({
      answer: "",
      overruled: false,
      question,
    })),
  }),
  initial: "answering",
  states: {
    answering: {
      on: {
        RESTORE: ({ event }) => ({
          context: { slots: event.slots, reported: event.reported },
          target: "verdict",
        }),
        CONFIRM: ({ context, event }) => {
          const slots = context.slots.map((slot, index): Slot => {
            const answer = event.answers[index] ?? "";
            const judgement = judgeByCode(slot.question, answer);

            return judgement === undefined
              ? { answer, overruled: false, question: slot.question }
              : {
                  answer,
                  judgement,
                  overruled: false,
                  question: slot.question,
                };
          });

          return {
            context: { ...context, slots },
            target:
              runnable(slots).length > 0 ? "running" : unjudgedTarget(slots),
          };
        },
        GIVE_UP: ({ context }) => ({
          context: {
            ...context,
            slots: context.slots.map((slot): Slot => ({
              ...slot,
              judgement: { correct: false, grader: "code" },
            })),
          },
          target: "verdict",
        }),
      },
    },
    done: {
      output: ({ context }) => ({
        _tag: "Graded",
        reported: context.reported,
        slots: context.slots,
      }),
      type: "final",
    },
    grading: {
      after: { [MODEL_TIMEOUT_MS]: { target: "modelSilent" } },
      invoke: {
        input: ({ context }) => ({ asked: undecided(context.slots) }),
        onDone: ({ context, event }) => {
          const slots = judged(
            context.slots,
            undecided(context.slots),
            event.output
          );

          return {
            context: { ...context, slots },
            target: undecided(slots).length > 0 ? "modelSilent" : "verdict",
          };
        },
        onError: { target: "modelSilent" },
        src: "askModel",
      },
    },
    modelSilent: {
      always: ({ context }) => ({
        target: undecided(context.slots).some((slot) => slot.question.long)
          ? "postponed"
          : "selfMark",
      }),
    },
    postponed: { output: () => ({ _tag: "Postponed" }), type: "final" },
    running: {
      invoke: {
        input: ({ context }) => ({ asked: runnable(context.slots) }),
        onDone: ({ context, event }) => {
          const slots = judged(
            context.slots,
            runnable(context.slots),
            event.output
          );

          return {
            context: { ...context, slots },
            target: unjudgedTarget(slots),
          };
        },
        // Without the engine, the language model reads the code instead.
        onError: { target: "grading" },
        src: "runCode",
      },
    },
    selfMark: {
      on: {
        MARK: ({ context, event }) => {
          const marks = [...event.marks];

          return {
            context: {
              ...context,
              slots: context.slots.map((slot): Slot =>
                slot.judgement === undefined
                  ? {
                      ...slot,
                      judgement: {
                        correct: marks.shift() ?? false,
                        grader: "self",
                      },
                    }
                  : slot
              ),
            },
            target: "verdict",
          };
        },
      },
    },
    verdict: {
      on: {
        CONTEST: ({ context, event }) => ({
          context: {
            ...context,
            slots: context.slots.map((slot, index): Slot =>
              index === event.index
                ? { ...slot, overruled: !slot.overruled }
                : slot
            ),
          },
        }),
        CONTINUE: { target: "done" },
        REPORT: ({ context }) => ({
          context: { ...context, reported: !context.reported },
        }),
      },
    },
  },
});
