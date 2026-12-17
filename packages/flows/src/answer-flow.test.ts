import { expect, test } from "bun:test";

import {
  CodeRunner,
  ModelGrader,
  ModelUnavailable,
  RunnerUnavailable,
} from "@diploma/grading";
import type { Judgement, Question } from "@diploma/grading";
import { createEffectActor, join, send, waitFor } from "@xstate/effect";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";

import { answerFlow, isRight, MODEL_TIMEOUT_MS } from "./answer-flow.ts";

const year: Question = {
  check: { _tag: "Exact", accept: ["1915"] },
  expected: "1915",
  id: "year",
  long: false,
  prompt: "In che anno?",
};

const short: Question = {
  expected: "Sarajevo",
  id: "short",
  long: false,
  prompt: "Dove?",
};

const essay: Question = {
  expected: "…",
  id: "essay",
  long: true,
  prompt: "Spiega perché.",
};

const offline = Layer.succeed(ModelGrader, {
  judge: () => Effect.fail(new ModelUnavailable({ reason: "offline" })),
});

const silent = Layer.succeed(ModelGrader, { judge: () => Effect.never });

const answering = (verdicts: readonly Judgement[]) =>
  Layer.succeed(ModelGrader, { judge: () => Effect.succeed(verdicts) });

const noEngine = Layer.succeed(CodeRunner, {
  judge: () => Effect.fail(new RunnerUnavailable({ reason: "offline" })),
});

const run = async <A, E>(
  program: Effect.Effect<
    A,
    E,
    CodeRunner | ModelGrader | import("effect").Scope.Scope
  >,
  grader: Layer.Layer<ModelGrader>,
  runner: Layer.Layer<CodeRunner> = noEngine
) =>
  await Effect.runPromise(
    program.pipe(
      Effect.scoped,
      Effect.provide(grader),
      Effect.provide(runner),
      Effect.provide(TestClock.layer())
    )
  );

test("an answer code can check reaches a verdict without the model", async () => {
  const program = Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [year] },
    });

    yield* send(actor, { answers: ["1915"], type: "CONFIRM" });
    const snapshot = yield* waitFor(actor, (state) => state.matches("verdict"));

    return snapshot.context.slots.map((slot) => slot.judgement);
  });

  expect(await run(program, offline)).toEqual([
    { correct: true, grader: "code" },
  ]);
});

test("giving up counts as wrong and shows the verdict at once", async () => {
  const program = Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [year] },
    });

    yield* send(actor, { type: "GIVE_UP" });
    const snapshot = yield* waitFor(actor, (state) => state.matches("verdict"));

    return snapshot.context.slots.every((slot) => !isRight(slot));
  });

  expect(await run(program, offline)).toBe(true);
});

test("the model judges what code cannot, and code keeps its own verdicts", async () => {
  const program = Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [year, short] },
    });

    yield* send(actor, { answers: ["1914", "A Sarajevo"], type: "CONFIRM" });
    const snapshot = yield* waitFor(actor, (state) => state.matches("verdict"));

    return snapshot.context.slots.map((slot) => slot.judgement?.grader);
  });

  const model = answering([
    { correct: true, grader: "model", reason: "Luogo giusto." },
  ]);

  expect(await run(program, model)).toEqual(["code", "model"]);
});

test("an unreachable model leaves a short answer to the learner", async () => {
  const program = Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [short] },
    });

    yield* send(actor, { answers: ["Sarajevo"], type: "CONFIRM" });
    yield* waitFor(actor, (state) => state.matches("selfMark"));
    yield* send(actor, { marks: [true], type: "MARK" });
    const snapshot = yield* waitFor(actor, (state) => state.matches("verdict"));

    return snapshot.context.slots.map((slot) => slot.judgement);
  });

  expect(await run(program, offline)).toEqual([
    { correct: true, grader: "self" },
  ]);
});

test("a model silent for ten seconds also leaves the answer to the learner", async () => {
  const program = Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [short] },
    });

    yield* send(actor, { answers: ["Sarajevo"], type: "CONFIRM" });
    yield* waitFor(actor, (state) => state.matches("grading"));
    yield* TestClock.adjust(MODEL_TIMEOUT_MS);

    const snapshot = yield* waitFor(actor, (state) =>
      state.matches("selfMark")
    );

    return snapshot.value;
  });

  expect(await run(program, silent)).toBe("selfMark");
});

test("a long answer is postponed when the model is unreachable", async () => {
  const program = Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [essay] },
    });

    yield* send(actor, { answers: ["Perché…"], type: "CONFIRM" });

    return yield* join(actor);
  });

  expect(await run(program, offline)).toEqual({ _tag: "Postponed" });
});

test("contesting a verdict flips it, and contesting again restores it", async () => {
  const program = Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [year] },
    });

    yield* send(actor, { answers: ["1914"], type: "CONFIRM" });
    yield* waitFor(actor, (state) => state.matches("verdict"));
    yield* send(actor, { index: 0, type: "CONTEST" });

    const flipped = yield* waitFor(actor, (state) =>
      state.context.slots.some((slot) => slot.overruled)
    );

    yield* send(actor, { index: 0, type: "CONTEST" });

    const restored = yield* waitFor(actor, (state) =>
      state.context.slots.every((slot) => !slot.overruled)
    );

    yield* send(actor, { type: "CONTINUE" });
    const output = yield* join(actor);

    return {
      flipped: flipped.context.slots.map(isRight),
      output: output._tag,
      restored: restored.context.slots.map(isRight),
    };
  });

  expect(await run(program, offline)).toEqual({
    flipped: [true],
    output: "Graded",
    restored: [false],
  });
});

test("a wrong answer that walks into a trap names its misconception", async () => {
  const area: Question = {
    check: { _tag: "Numeric", tolerance: 0.001, value: 4 },
    expected: "4",
    id: "area",
    long: false,
    prompt: "Area",
    traps: [
      {
        check: { _tag: "Numeric", tolerance: 0.001, value: -4 },
        misconceptionId: "ordine",
      },
    ],
  };

  const judge = (answer: string) =>
    Effect.gen(function* () {
      const actor = yield* createEffectActor(answerFlow, {
        input: { questions: [area] },
      });

      yield* send(actor, { answers: [answer], type: "CONFIRM" });

      const snapshot = yield* waitFor(actor, (state) =>
        state.matches("verdict")
      );

      return snapshot.context.slots[0]?.judgement;
    });

  expect(await run(judge("-4"), offline)).toEqual({
    correct: false,
    grader: "code",
    misconceptionId: "ordine",
  });
  expect(await run(judge("9"), offline)).toEqual({
    correct: false,
    grader: "code",
  });
  expect(await run(judge("4"), offline)).toEqual({
    correct: true,
    grader: "code",
  });
});

const query: Question = {
  check: {
    _tag: "Sql",
    ordered: false,
    probes: [],
    setup: "",
    solution: "SELECT 1",
  },
  expected: "SELECT 1",
  id: "query",
  long: false,
  prompt: "Scrivi la query.",
};

const gradersOf = (answers: readonly string[]) =>
  Effect.gen(function* () {
    const actor = yield* createEffectActor(answerFlow, {
      input: { questions: [short, query] },
    });

    yield* send(actor, { answers, type: "CONFIRM" });
    const snapshot = yield* waitFor(actor, (state) => state.matches("verdict"));

    return snapshot.context.slots.map((slot) => [
      slot.judgement?.grader,
      slot.judgement?.reason,
    ]);
  });

test("code is run, and only the rest goes to the model", async () => {
  const runner = Layer.succeed(CodeRunner, {
    judge: () =>
      Effect.succeed({ correct: false, grader: "code", reason: "Vuoto." }),
  });

  const model = answering([{ correct: true, grader: "model", reason: "Sì." }]);

  expect(
    await run(gradersOf(["A Sarajevo", "SELECT 2"]), model, runner)
  ).toEqual([
    ["model", "Sì."],
    ["code", "Vuoto."],
  ]);
});

test("without the engine, the model reads the code too", async () => {
  const model = answering([
    { correct: true, grader: "model", reason: "Uno." },
    { correct: true, grader: "model", reason: "Due." },
  ]);

  expect(await run(gradersOf(["A Sarajevo", "SELECT 1"]), model)).toEqual([
    ["model", "Uno."],
    ["model", "Due."],
  ]);
});
