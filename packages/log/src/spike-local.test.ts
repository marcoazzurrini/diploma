import { expect, test } from "bun:test";

import { Effect, Layer, Schema } from "effect";
import {
  EventGroup,
  EventJournal,
  EventLog,
  EventLogEncryption,
} from "effect/eventlog";

const Answers = EventGroup.empty.add({
  tag: "AnswerGraded",
  primaryKey: (payload) => payload.answerId,
  payload: Schema.Struct({
    answerId: Schema.String,
    topicId: Schema.String,
    correct: Schema.Boolean,
    at: Schema.Number,
  }),
});

const schema = EventLog.schema(Answers);

test("events are written to a journal, handled, and readable for replay", async () => {
  const seen: string[] = [];

  const handlers = EventLog.group(Answers, (h) =>
    h.handle("AnswerGraded", ({ payload }) =>
      Effect.sync(() => {
        seen.push(`${payload.topicId}:${payload.correct}`);
      })
    )
  );

  const identity = Layer.effect(EventLog.Identity, EventLog.makeIdentity).pipe(
    Layer.provide(EventLogEncryption.layerSubtle)
  );

  const live = EventLog.layer(schema, handlers).pipe(
    Layer.provide(EventJournal.layerMemory),
    Layer.provide(identity)
  );

  const program = Effect.gen(function* program() {
    const write = yield* EventLog.makeClient(schema);
    yield* write({
      event: "AnswerGraded",
      payload: {
        answerId: "a1",
        topicId: "storia.giolitti",
        correct: true,
        at: 1,
      },
    });
    yield* write({
      event: "AnswerGraded",
      payload: {
        answerId: "a2",
        topicId: "mate.derivate",
        correct: false,
        at: 2,
      },
    });
    const log = yield* EventLog.EventLog;

    return yield* log.entries;
  });

  const entries = await Effect.runPromise(program.pipe(Effect.provide(live)));
  expect(seen).toEqual(["storia.giolitti:true", "mate.derivate:false"]);
  expect(entries.map((e) => e.event)).toEqual(["AnswerGraded", "AnswerGraded"]);
  expect(entries.map((e) => e.primaryKey)).toEqual(["a1", "a2"]);
});
