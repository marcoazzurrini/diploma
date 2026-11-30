import { expect, test } from "bun:test";

import {
  createEffectActor,
  createEffectLogic,
  send,
  setupEffect,
  waitFor,
} from "@xstate/effect";
import { Context, Effect, Schema } from "effect";
import { TestClock } from "effect/testing";

class Grader extends Context.Service<
  Grader,
  { readonly grade: (answer: string) => Effect.Effect<boolean, Error> }
>()("@diploma/Grader") {}

const grade = createEffectLogic({
  schemas: {
    input: Schema.Struct({ answer: Schema.String }),
    output: Schema.Boolean,
  },
  effect: ({ input }) => Grader.use((g) => g.grade(input.answer)),
});

const gradingMachine = setupEffect({
  schemas: {
    context: Schema.Struct({ answer: Schema.String, correct: Schema.Boolean }),
    events: { CONFIRM: Schema.Struct({ answer: Schema.String }) },
  },
  actors: { grade },
}).createMachine({
  context: () => ({ answer: "", correct: false }),
  initial: "answering",
  states: {
    answering: {
      on: {
        CONFIRM: ({ context, event }) => ({
          target: "grading",
          context: { ...context, answer: event.answer },
        }),
      },
    },
    grading: {
      after: { 10_000: { target: "selfMark" } },
      invoke: {
        src: "grade",
        input: ({ context }) => ({ answer: context.answer }),
        onDone: ({ context, event }) => ({
          target: "verdict",
          context: { ...context, correct: event.output },
        }),
        onError: { target: "selfMark" },
      },
    },
    selfMark: { type: "final" },
    verdict: { type: "final" },
  },
});

test("a grader that answers leads to a verdict", async () => {
  const program = Effect.gen(function* program() {
    const actor = yield* createEffectActor(gradingMachine);
    yield* send(actor, { type: "CONFIRM", answer: "1914" });
    const snapshot = yield* waitFor(actor, (s) => s.matches("verdict"));

    return snapshot.context.correct;
  });

  const correct = await Effect.runPromise(
    program.pipe(
      Effect.scoped,
      Effect.provideService(Grader, {
        grade: (a) => Effect.succeed(a === "1914"),
      })
    )
  );

  expect(correct).toBe(true);
});

test("a grader silent for 10 seconds leads to the self-mark checklist", async () => {
  const program = Effect.gen(function* program() {
    const actor = yield* createEffectActor(gradingMachine);
    yield* send(actor, { type: "CONFIRM", answer: "1914" });
    yield* waitFor(actor, (s) => s.matches("grading"));
    yield* TestClock.adjust("10 seconds");
    const snapshot = yield* waitFor(actor, (s) => s.matches("selfMark"));

    return snapshot.value;
  });

  const value = await Effect.runPromise(
    program.pipe(
      Effect.scoped,
      Effect.provideService(Grader, { grade: () => Effect.never }),
      Effect.provide(TestClock.layer())
    )
  );

  expect(value).toBe("selfMark");
});
