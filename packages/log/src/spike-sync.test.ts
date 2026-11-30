import { expect, test } from "bun:test";

import { Effect, Layer, Queue, Schedule, Schema } from "effect";
import {
  EventGroup,
  EventJournal,
  EventLog,
  EventLogEncryption,
} from "effect/eventlog";
import type { EventLogRemote } from "effect/eventlog";

const Answers = EventGroup.empty.add({
  tag: "AnswerGraded",
  primaryKey: (payload) => payload.answerId,
  payload: Schema.Struct({ answerId: Schema.String, topicId: Schema.String }),
});

const schema = EventLog.schema(Answers);

/** Stands in for the Worker and its D1 table: an append-only list with a sequence. */
const makeServer = () => {
  const rows: EventJournal.Entry[] = [];

  return {
    rows,
    push: (entries: readonly EventJournal.Entry[]) =>
      entries.map((entry) => {
        let sequence = rows.findIndex((row) => row.idString === entry.idString);

        if (sequence === -1) {
          sequence = rows.push(entry) - 1;
        }

        return { entryId: entry.id, sequence };
      }),
    pull: (from: number) =>
      rows
        .slice(from)
        .map(
          (entry, i) =>
            new EventJournal.RemoteEntry({ remoteSequence: from + i, entry })
        ),
  };
};

type Server = ReturnType<typeof makeServer>;

const remoteId = EventJournal.makeRemoteIdUnsafe();

const remoteLayer = (server: Server) =>
  Layer.effectDiscard(
    Effect.gen(function* layerRemote() {
      const registry = yield* EventLog.Registry;

      const remote: EventLogRemote.EventLogRemote["Service"] = {
        id: remoteId,
        changes: ({ startSequence }) =>
          Effect.gen(function* changes() {
            const queue = yield* Queue.unbounded<
              EventJournal.RemoteEntry,
              EventLogRemote.EventLogRemoteError
            >();

            let cursor = startSequence;

            const poll = Effect.sync(() => {
              const fresh = server.pull(cursor);
              cursor += fresh.length;
              Queue.offerAllUnsafe(queue, fresh);
            });

            yield* poll.pipe(
              Effect.repeat(Schedule.spaced("10 millis")),
              Effect.forkScoped
            );

            return queue;
          }),
        write: ({ entries }) => Effect.sync(() => server.push(entries)),
        whenAuthenticated: (effect) => effect,
      };

      yield* registry.registerRemote(remote);
    })
  );

const makeDevice = (server: Server, seen: string[]) => {
  const handlers = EventLog.group(Answers, (h) =>
    h.handle("AnswerGraded", ({ payload }) =>
      Effect.sync(() => {
        seen.push(payload.answerId);
      })
    )
  );

  const identity = Layer.effect(EventLog.Identity, EventLog.makeIdentity).pipe(
    Layer.provide(EventLogEncryption.layerSubtle)
  );

  const log = EventLog.layer(schema, handlers).pipe(
    Layer.provide(EventJournal.layerMemory),
    Layer.provide(identity)
  );

  return remoteLayer(server).pipe(Layer.provideMerge(log));
};

const writeAnswer = (answerId: string) =>
  Effect.gen(function* write() {
    const client = yield* EventLog.makeClient(schema);
    yield* client({
      event: "AnswerGraded",
      payload: { answerId, topicId: "t" },
    });
  });

test("an answer written on one device reaches the server and a second device", async () => {
  const server = makeServer();
  const seenA: string[] = [];
  const seenB: string[] = [];

  const deviceA = writeAnswer("a1").pipe(
    Effect.andThen(Effect.sleep("150 millis")),
    Effect.provide(makeDevice(server, seenA))
  );

  const deviceB = Effect.sleep("300 millis").pipe(
    Effect.andThen(writeAnswer("b1")),
    Effect.andThen(Effect.sleep("150 millis")),
    Effect.provide(makeDevice(server, seenB))
  );

  await Effect.runPromise(Effect.all([deviceA, deviceB], { concurrency: 2 }));

  expect(server.rows.map((r) => r.primaryKey).toSorted()).toEqual(["a1", "b1"]);
  expect(seenA).toContain("a1");
  expect(seenB.toSorted()).toEqual(["a1", "b1"]);
});
