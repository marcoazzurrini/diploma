import { Judgement, ModelGrader, Question, runCheck } from "@diploma/grading";
import { createEffectLogic, setupEffect } from "@xstate/effect";
import { Schema } from "effect";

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

const Context = Schema.Struct({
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
  const result = runCheck(question.check, answer);

  if (result === "undecided") {
    return undefined;
  }

  const misconceptionId =
    result === "wrong" ? trapped(question, answer) : undefined;

  return misconceptionId === undefined
    ? { correct: result === "right", grader: "code" }
    : { correct: false, grader: "code", misconceptionId };
};

const undecided = (slots: readonly Slot[]) =>
  slots.filter((slot) => slot.judgement === undefined);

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

/**
 * One task from answer to verdict. Code checks run first. What they cannot
 * decide goes to the language model; if it is silent for ten seconds, a short
 * answer is marked by the learner and a long one is postponed.
 */
export const answerFlow = setupEffect({
  actors: { askModel },
  schemas: {
    context: Context,
    events: {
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
            target: undecided(slots).length > 0 ? "grading" : "verdict",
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
          const verdicts = [...event.output];

          const slots = context.slots.map((slot): Slot => {
            const judgement = slot.judgement ?? verdicts.shift();

            return judgement === undefined ? slot : { ...slot, judgement };
          });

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
