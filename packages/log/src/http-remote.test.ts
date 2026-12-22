import { expect, test } from "bun:test";

import { LearnerEvent } from "@diploma/core";
import { Effect, Layer, Schema } from "effect";
import { EventJournal } from "effect/eventlog";

import { AnswerLog, answerLogLayer, identityLayer } from "./answer-log.ts";
import { resetEntry } from "./history.ts";
import { httpRemoteLayer, upload, restoreJournal } from "./http-remote.ts";
import type { SyncTransport, WireEntry } from "./http-remote.ts";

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

/** Stands in for the Worker and its D1 table. `down` makes every request fail. */
const makeServer = () => {
  const rows: (WireEntry & { sequence: number })[] = [];
  const state = { down: false };

  const transport: SyncTransport = {
    pull: async (from) => {
      await Promise.resolve();

      if (state.down) {
        throw new Error("offline");
      }

      return rows.filter((row) => row.sequence >= from);
    },
    push: async (entries) => {
      await Promise.resolve();

      if (state.down) {
        throw new Error("offline");
      }

      for (const entry of entries) {
        if (!rows.some((row) => row.entryId === entry.entryId)) {
          rows.push({ ...entry, sequence: rows.length + 1 });
        }
      }

      return rows.filter((row) =>
        entries.some((entry) => entry.entryId === row.entryId)
      );
    },
  };

  return { rows, state, transport };
};

const device = (transport: SyncTransport) => {
  const log = answerLogLayer(EventJournal.layerMemory).pipe(
    Layer.provide(identityLayer(undefined, () => {}))
  );

  return httpRemoteLayer(transport, "1 seconds").pipe(Layer.provideMerge(log));
};

const record = (event: LearnerEvent) =>
  Effect.gen(function* () {
    const log = yield* AnswerLog;
    yield* log.record(event);
  });

const readAfter = (wait: `${number} millis`) =>
  Effect.gen(function* () {
    yield* Effect.sleep(wait);
    const log = yield* AnswerLog;

    return yield* log.events;
  });

/** The answer ids in a list of events, sorted. */
const ids = (events: readonly LearnerEvent[]): readonly string[] =>
  events
    .flatMap((event) => (event._tag === "ItemAnswered" ? [event.answerId] : []))
    .toSorted();

test("an answer written on one device reaches the server and a second device", async () => {
  const server = makeServer();

  await Effect.runPromise(
    record(answer("a1", 1)).pipe(
      Effect.andThen(Effect.sleep("200 millis")),
      Effect.provide(device(server.transport))
    )
  );

  expect(server.rows.length).toBe(1);

  const seenOnSecond = await Effect.runPromise(
    readAfter("300 millis").pipe(Effect.provide(device(server.transport)))
  );

  expect(seenOnSecond).toEqual([answer("a1", 1)]);
});

test("answers from two devices end up on both, with no duplicates on the server", async () => {
  const server = makeServer();

  const first = record(answer("a1", 1)).pipe(
    Effect.andThen(readAfter("1500 millis")),
    Effect.provide(device(server.transport))
  );

  const second = record(answer("b1", 2)).pipe(
    Effect.andThen(readAfter("1500 millis")),
    Effect.provide(device(server.transport))
  );

  const [onFirst, onSecond] = await Effect.runPromise(
    Effect.all([first, second], { concurrency: 2 })
  );

  expect(ids(onFirst)).toEqual(["a1", "b1"]);
  expect(ids(onSecond)).toEqual(["a1", "b1"]);
  expect(server.rows.length).toBe(2);
});

test("an answer written while the server is unreachable is kept and sent later", async () => {
  const server = makeServer();
  server.state.down = true;

  const program = Effect.gen(function* () {
    yield* record(answer("a1", 1));
    const whileDown = yield* readAfter("200 millis");
    server.state.down = false;
    yield* record(answer("a2", 2));
    yield* Effect.sleep("1500 millis");

    return whileDown;
  });

  const whileDown = await Effect.runPromise(
    program.pipe(Effect.provide(device(server.transport)))
  );

  expect(whileDown).toEqual([answer("a1", 1)]);
  expect(server.rows.length).toBe(2);
});

test("a course reset survives late offline uploads without losing other subjects", async () => {
  const server = makeServer();
  const other = decode({ ...answer("other", 1), courseId: "matematica" });
  await Effect.runPromise(upload(server.transport, [resetEntry("storia", 10)]));

  const late = Effect.gen(function* () {
    const log = yield* AnswerLog;
    yield* log.recordMany([answer("before", 5), other, answer("after", 11)]);
    yield* Effect.sleep("200 millis");
  });

  await Effect.runPromise(late.pipe(Effect.provide(device(server.transport))));
  expect(server.rows).toHaveLength(4);

  const restored = await Effect.runPromise(
    readAfter("300 millis").pipe(Effect.provide(device(server.transport)))
  );

  expect(restored).toEqual([other, answer("after", 11)]);
});

test("first restore waits for all pages and resumes from the committed cursor", async () => {
  const server = makeServer();
  await Effect.runPromise(
    upload(server.transport, [
      resetEntry("storia", 10),
      resetEntry("matematica", 11),
    ])
  );
  const cursors: number[] = [];

  const paged = {
    ...server.transport,
    pull: async (from: number) => {
      cursors.push(from);
      const page = await server.transport.pull(from);

      return page.slice(0, 1);
    },
  };

  const program = Effect.gen(function* () {
    yield* restoreJournal(paged);
    yield* restoreJournal(paged);
    const journal = yield* EventJournal.EventJournal;

    return yield* journal.entries;
  });

  const restored = await Effect.runPromise(
    program.pipe(Effect.provide(EventJournal.layerMemory))
  );

  expect(restored).toHaveLength(2);
  expect(cursors).toEqual([0, 2, 3, 3]);
});
