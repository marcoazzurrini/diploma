import { expect, test } from "bun:test";

import { LearnerEvent } from "@diploma/core";
import { Effect, Layer, Schema } from "effect";
import { EventJournal } from "effect/eventlog";

import { AnswerLog, answerLogLayer, identityLayer } from "./answer-log.ts";

const decode = Schema.decodeUnknownSync(LearnerEvent);

const answer = (id: string, at: number) =>
  decode({
    _tag: "ItemAnswered",
    answerId: id,
    at,
    correct: true,
    courseId: "storia",
    grader: "code",
    itemId: "st.i1",
    topicId: "st.t1",
  });

const kept: string[] = [];

const live = answerLogLayer(EventJournal.layerMemory).pipe(
  Layer.provide(
    identityLayer(undefined, (encoded) => {
      kept.push(encoded);
    })
  )
);

test("recorded events come back whole and in order", async () => {
  const program = Effect.gen(function* program() {
    const log = yield* AnswerLog;
    yield* log.record(answer("a1", 1));
    yield* log.record(answer("a2", 2));

    return yield* log.events;
  });

  const events = await Effect.runPromise(program.pipe(Effect.provide(live)));
  expect(events).toEqual([answer("a1", 1), answer("a2", 2)]);
});

test("a listener hears each recorded event and can stop listening", async () => {
  let heard = 0;

  const program = Effect.gen(function* program() {
    const log = yield* AnswerLog;

    const stop = log.onArrival(() => {
      heard += 1;
    });

    yield* log.record(answer("b1", 1));
    stop();
    yield* log.record(answer("b2", 2));
  });

  await Effect.runPromise(program.pipe(Effect.provide(live)));
  expect(heard).toBe(1);
});

test("a new identity is handed to the caller to keep", () => {
  expect(kept.length).toBeGreaterThan(0);
  expect(kept[0]?.length).toBeGreaterThan(20);
});

test("one task commits together and signals once", async () => {
  const program = Effect.gen(function* () {
    const log = yield* AnswerLog;
    const heard: string[] = [];
    log.onArrival((source) => {
      heard.push(source);
    });
    yield* log.recordMany([answer("a1", 1), answer("a2", 2)]);
    expect(heard).toEqual(["local"]);

    return yield* log.events;
  });

  expect(await Effect.runPromise(program.pipe(Effect.provide(live)))).toEqual([
    answer("a1", 1),
    answer("a2", 2),
  ]);
});
