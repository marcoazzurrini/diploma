import { LearnerEvent } from "@diploma/core";
import { Context, Data, Effect, Layer, Schema } from "effect";
import type { EventJournal } from "effect/eventlog";
import { EventGroup, EventLog, EventLogEncryption } from "effect/eventlog";

/**
 * Key that tells two log entries apart. Every learner event gets its own key,
 * so entries written on different devices never count as a conflict.
 */
const keyOf = (event: LearnerEvent): string =>
  "answerId" in event && event._tag !== "VerdictOverruled"
    ? event.answerId
    : `${event._tag}:${event.courseId}:${event.at}`;

/** The one kind of entry in the journal: a learner event, stored whole. */
export const Recorded = EventGroup.empty.add({
  payload: LearnerEvent,
  primaryKey: keyOf,
  tag: "LearnerEvent",
});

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
    /** Every event in the log, oldest first. */
    readonly events: Effect.Effect<readonly LearnerEvent[], AnswerLogError>;
    /** Calls `listener` after an event arrives, from this device or another. */
    readonly onArrival: (listener: () => void) => () => void;
  }
>()("@diploma/log/AnswerLog") {}

const { LearnerEvent: recordedEvent } = Recorded.events;

if (recordedEvent === undefined) {
  throw new Error("the event group lost its LearnerEvent definition");
}

const decodePayload = Schema.decodeUnknownEffect(
  recordedEvent.payloadSchemaBinary
);

/** Functions to call when an entry is committed. Shared by the handler and the service. */
class Listeners extends Context.Service<Listeners, Set<() => void>>()(
  "@diploma/log/Listeners"
) {}

const make = Effect.gen(function* () {
  const log = yield* EventLog.EventLog;
  const write = yield* EventLog.makeClient(logSchema);
  const listeners = yield* Listeners;

  return AnswerLog.of({
    events: log.entries.pipe(
      Effect.flatMap((entries) =>
        Effect.forEach(
          entries.filter((entry) => entry.event === "LearnerEvent"),
          (entry) => decodePayload(entry.payload)
        )
      ),
      Effect.mapError((cause) => new AnswerLogError({ cause }))
    ),
    onArrival: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    record: (event) =>
      write({ event: "LearnerEvent", payload: event }).pipe(
        Effect.mapError((cause) => new AnswerLogError({ cause })),
        Effect.provideService(EventLog.EventLog, log)
      ),
  });
});

/** The journal runs this for every committed entry, local or remote. */
const handlers = EventLog.group(Recorded, (group) =>
  group.handle("LearnerEvent", () =>
    Effect.gen(function* () {
      const listeners = yield* Listeners;

      for (const listener of listeners) {
        listener();
      }
    })
  )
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
  const listeners = Layer.sync(Listeners, () => new Set<() => void>());

  const eventLog = EventLog.layer(logSchema, handlers).pipe(
    Layer.provide(journal),
    Layer.provideMerge(listeners)
  );

  return Layer.effect(AnswerLog, make).pipe(Layer.provideMerge(eventLog));
};
