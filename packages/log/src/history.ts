import { LearnerEvent } from "@diploma/core";
import { Effect, Schema } from "effect";
import { EventGroup, EventJournal } from "effect/eventlog";

const keyOf = (event: LearnerEvent): string =>
  "answerId" in event && event._tag !== "VerdictOverruled"
    ? event.answerId
    : `${event._tag}:${event.courseId}:${event.at}`;

// Keep the original binary learner codec intact. A reset is an independent
// journal marker, never a destructive replacement of a device's database.
export const Recorded = EventGroup.empty
  .add({
    payload: LearnerEvent,
    primaryKey: keyOf,
    tag: "LearnerEvent",
  })
  .add({
    tag: "CourseReset",
    payload: Schema.Struct({
      courseId: Schema.NonEmptyString,
      at: Schema.Finite,
    }),
    primaryKey: ({ courseId }) => courseId,
  });

const learner = Recorded.events.LearnerEvent;
const reset = Recorded.events.CourseReset;

if (!learner || !reset) {
  throw new Error("Missing journal codec");
}

const decodeEvent = Schema.decodeUnknownEffect(learner.payloadSchemaBinary);
const decodeReset = Schema.decodeUnknownEffect(reset.payloadSchemaBinary);
const encodeReset = Schema.encodeSync(reset.payloadSchemaBinary);

export const resetEntry = (courseId: string, at: number) =>
  new EventJournal.Entry({
    id: EventJournal.makeEntryIdUnsafe({ msecs: at }),
    event: "CourseReset",
    primaryKey: courseId,
    payload: encodeReset({ courseId, at }),
  });

export const readHistory = (entries: readonly EventJournal.Entry[]) =>
  Effect.gen(function* () {
    const cutoffs = new Map<string, number>();
    const events: LearnerEvent[] = [];

    for (const entry of entries) {
      if (entry.event === "CourseReset") {
        const { courseId, at } = yield* decodeReset(entry.payload);
        cutoffs.set(courseId, Math.max(at, cutoffs.get(courseId) ?? -Infinity));
      } else if (entry.event === "LearnerEvent") {
        const event = yield* decodeEvent(entry.payload);

        if (!("_tag" in event)) {
          throw new Error("Invalid event");
        }

        events.push(event);
      } else {
        throw new Error("Unsupported journal version");
      }
    }

    return events.filter(
      (event) => event.at > (cutoffs.get(event.courseId) ?? -Infinity)
    );
  });
