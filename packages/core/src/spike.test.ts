import { expect, test } from "bun:test";

import { Arbitrary, Effect, Result, Schema } from "effect";
import { Rating } from "ts-fsrs";

import { createMemoryScheduler } from "./memory.ts";

const AnswerGraded = Schema.TaggedStruct("AnswerGraded", {
  topicId: Schema.String.pipe(Schema.brand("TopicId")),
  correct: Schema.Boolean,
});

const CreditGranted = Schema.TaggedStruct("CreditGranted", {
  topicId: Schema.String.pipe(Schema.brand("TopicId")),
});

const LogEventSchema = Schema.Union([AnswerGraded, CreditGranted]).pipe(
  Schema.toTaggedUnion("_tag")
);

type LogEvent = typeof LogEventSchema.Type;

test("ts-fsrs schedules with FSRS-7 and a 45 day cap, and replay is deterministic", async () => {
  const scheduler = await createMemoryScheduler();

  const run = () => {
    let now = new Date("2027-01-01T08:00:00.000Z");
    let card = scheduler.newCard({ now });

    for (let i = 0; i < 12; i += 1) {
      ({ card } = scheduler.review({ card, grade: Rating.Good, now }));
      now = new Date(card.dueAt);
    }

    return { ...card, cardId: "fixed" };
  };

  const a = run();
  const b = run();
  expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  expect(a.scheduledDays).toBeLessThanOrEqual(45);
  expect(a.scheduledDays).toBeGreaterThan(1);
});

test("Schema decodes to a Result without throwing", () => {
  const decode = Schema.decodeUnknownResult(LogEventSchema);
  expect(
    Result.isSuccess(decode({ _tag: "CreditGranted", topicId: "t1" }))
  ).toBe(true);
  expect(Result.isFailure(decode({ _tag: "Nope" }))).toBe(true);
});

test("Schema derives generators and Effect checks a property over event lists", async () => {
  const events = Arbitrary.array(Arbitrary.schema(LogEventSchema), {
    maxLength: 30,
  });

  const count = (list: readonly LogEvent[]) =>
    list.reduce(
      (n, e) =>
        n +
        LogEventSchema.match(e, {
          AnswerGraded: () => 1,
          CreditGranted: () => 0,
        }),
      0
    );

  const result = await Effect.runPromise(
    Arbitrary.checkEffect(events, (list) => count(list) <= list.length, {
      runs: 200,
    })
  );

  expect(Arbitrary.formatCheckFailure(result)).toBeUndefined();
  expect(result._tag).toBe("Passed");
});
