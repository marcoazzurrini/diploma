import type { LearnerEvent } from "@diploma/core";
import type { Schema } from "effect";
import { Context, Data, Effect, Layer } from "effect";
import { EventJournal, EventLog, EventLogEncryption } from "effect/eventlog";

import { Recorded, readHistory } from "./history.ts";

export { Recorded } from "./history.ts";

export const logSchema = EventLog.schema(Recorded);

/** The log could not be read or written. `cause` holds the underlying error. */
export class AnswerLogError extends Data.TaggedError("AnswerLogError")<{
  readonly cause: EventJournal.EventJournalError | Schema.SchemaError;
}> {}

/**
 * The append-only answer log. It is the source of truth: the learner state is
 * rebuilt from `events`, never stored.
 */
export class AnswerLog extends Context.Service<
  AnswerLog,
  {
    /** Appends one event. It is durable when the effect succeeds. */
    readonly record: (
      event: LearnerEvent
    ) => Effect.Effect<void, AnswerLogError>;
    readonly recordMany: (
      events: readonly LearnerEvent[]
    ) => Effect.Effect<void, AnswerLogError>;
    /** Every event in the log, oldest first. */
    readonly events: Effect.Effect<readonly LearnerEvent[], AnswerLogError>;
    /** Calls `listener` after an event arrives, from this device or another. */
    readonly onArrival: (listener: (source: Source) => void) => () => void;
  }
>()("@diploma/log/AnswerLog") {}

/** Functions to call when an entry is committed. Shared by the handler and the service. */
type Source = "local" | "remote";

class Listeners extends Context.Service<
  Listeners,
  Set<(source: Source) => void>
>()("@diploma/log/Listeners") {}

const make = Effect.gen(function* () {
  const log = yield* EventLog.EventLog;
  const write = yield* EventLog.makeClient(logSchema);
  const listeners = yield* Listeners;

  return AnswerLog.of({
    events: log.entries.pipe(
      Effect.flatMap(readHistory),
      Effect.mapError((cause) => new AnswerLogError({ cause }))
    ),
    onArrival: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    recordMany: ([first, ...rest]) =>
      first === undefined
        ? Effect.void
        : log
            .writeMany({
              schema: logSchema,
              events: [
                { event: "LearnerEvent", payload: first },
                ...rest.map((payload) => ({
                  event: "LearnerEvent" as const,
                  payload,
                })),
              ],
            })
            .pipe(
              Effect.asVoid,
              Effect.mapError((cause) => new AnswerLogError({ cause }))
            ),
    record: (event) =>
      write({ event: "LearnerEvent", payload: event }).pipe(
        Effect.mapError((cause) => new AnswerLogError({ cause })),
        Effect.provideService(EventLog.EventLog, log)
      ),
  });
});

const handlers = EventLog.group(Recorded, (group) =>
  group
    .handle("LearnerEvent", () => Effect.void)
    .handle("CourseReset", () => Effect.void)
);

// Event handlers run before the underlying IndexedDB transaction. Invalidate
// once the transaction succeeds, including when a remote batch lands.
const observe = Layer.effect(
  EventJournal.EventJournal,
  Effect.gen(function* () {
    const journal = yield* EventJournal.EventJournal;
    const listeners = yield* Listeners;

    const notify = (source: Source) =>
      Effect.sync(() => {
        for (const listener of listeners) {
          listener(source);
        }
      });

    return EventJournal.EventJournal.of({
      ...journal,
      writeMany: (options) =>
        journal.writeMany(options).pipe(Effect.tap(notify("local"))),
      writeFromRemote: (options) =>
        journal.writeFromRemote(options).pipe(Effect.tap(notify("remote"))),
    });
  })
);

/**
 * Identity of this device's log. A new one is made unless a stored one is
 * given; the caller keeps `encoded` to give it back next time.
 */
export const identityLayer = (
  stored: string | undefined,
  keep: (encoded: string) => void
) =>
  Layer.effect(
    EventLog.Identity,
    Effect.gen(function* () {
      if (stored !== undefined) {
        return EventLog.decodeIdentityString(stored);
      }

      const fresh = yield* EventLog.makeIdentity;
      keep(EventLog.encodeIdentityString(fresh));

      return fresh;
    })
  ).pipe(Layer.provide(EventLogEncryption.layerSubtle));

/**
 * The answer log on top of a journal. Remote replicas, when there are any,
 * are layers that register themselves with the same event log.
 */
export const answerLogLayer = <E, R>(
  journal: Layer.Layer<EventJournal.EventJournal, E, R>
) => {
  const listeners = Layer.sync(
    Listeners,
    () => new Set<(source: Source) => void>()
  );

  const eventLog = EventLog.layer(logSchema, handlers).pipe(
    Layer.provide(observe.pipe(Layer.provide(journal))),
    Layer.provideMerge(listeners)
  );

  return Layer.effect(AnswerLog, make).pipe(Layer.provideMerge(eventLog));
};
