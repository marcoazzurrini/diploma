import { AnswerId, LearnerEvent } from "@diploma/core";
import {
  ItemId,
  TopicId,
  ProblemId,
  MisconceptionId,
  CourseId,
} from "@diploma/course-format";
import { RoundResult, Verdict } from "@diploma/flows";
import type { SessionProgress } from "@diploma/flows";
import { Result, Schema } from "effect";
import { useSyncExternalStore } from "react";

import { ownerKey } from "./account.ts";
import { curriculum } from "./courses.ts";
import type { Learner } from "./learner.ts";

export const OpenSession = Schema.Struct({
  /** When the last task of the session was finished. */
  at: Schema.Number,
  progress: Schema.optionalKey(Schema.String),
  revision: Schema.optionalKey(Schema.String),
  courseId: Schema.optional(CourseId),
  minutes: Schema.Literals([5, 15, 30, 60]),
});

export type OpenSession = typeof OpenSession.Type;

const decode = Schema.decodeUnknownResult(Schema.fromJsonString(OpenSession));
const encode = Schema.encodeSync(Schema.fromJsonString(OpenSession));

const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) {
    listener();
  }
};

/** Remembers that a session is running, so it can be offered again if the tab closes. */
export const markSessionOpen = (session: OpenSession) => {
  localStorage.setItem(ownerKey("open-session"), encode(session));
  notify();
};

/** Forgets the running session: it ended, or the learner left it on purpose. */
export const markSessionClosed = () => {
  localStorage.removeItem(ownerKey("open-session"));
  notify();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => localStorage.getItem(ownerKey("open-session"));
const getServerSnapshot = () => null;

const parse = (stored: string | null): OpenSession | undefined => {
  const parsed = stored === null ? undefined : decode(stored);

  if (parsed === undefined || Result.isFailure(parsed)) {
    return undefined;
  }

  return parsed.success;
};

export const useOpenSession = () =>
  parse(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot));

export const readOpenSession = () => parse(getSnapshot());

type Ready = Extract<Learner, { status: "ready" }>;

// Journal decoding can reorder fields. Do not lose a checkpoint on that alone.
const encodeEvent = Schema.encodeSync(LearnerEvent);

const lastEvent = (learner: Ready) => {
  const event = learner.events.at(-1);

  return event && encodeEvent(event);
};

export const revision = (learner: Ready) =>
  JSON.stringify([
    learner.events.length,
    lastEvent(learner),
    Array.from(curriculum.courses.values(), (course) => course.version),
  ]);

const base = { courseId: CourseId, topicId: TopicId };

const progressSchema = Schema.Struct({
  round: Schema.optionalKey(Schema.Array(RoundResult)),
  attempt: Schema.optionalKey(
    Schema.Struct({
      id: AnswerId,
      verdict: Verdict,
      problemId: Schema.optionalKey(ProblemId),
    })
  ),
  minutes: Schema.Number,
  startedAt: Schema.Number,
  postponed: Schema.Number,
  blocks: Schema.Array(
    Schema.Struct({
      courseId: CourseId,
      minutes: Schema.Number,
      total: Schema.Number,
      done: Schema.Number,
    })
  ),
  queue: Schema.Array(
    Schema.Union([
      Schema.Struct({
        ...base,
        _tag: Schema.Literal("Reading"),
        section: Schema.optionalKey(Schema.Number),
      }),
      Schema.Struct({ ...base, _tag: Schema.Literal("Example") }),
      Schema.Struct({ ...base, _tag: Schema.Literal("Card"), itemId: ItemId }),
      Schema.Struct({
        ...base,
        _tag: Schema.Literal("Practice"),
        served: Schema.Number,
      }),
      Schema.Struct({
        ...base,
        _tag: Schema.Literal("Diagnostic"),
        misconceptionId: MisconceptionId,
      }),
      Schema.Struct({
        ...base,
        _tag: Schema.Literal("Problem"),
        problemId: ProblemId,
        mode: Schema.Literals(["lesson", "review"]),
      }),
    ])
  ),
});

export const restore = (
  learner: Ready,
  saved: OpenSession | undefined
): SessionProgress | undefined => {
  try {
    if (saved?.revision !== revision(learner) || saved.progress === undefined) {
      return undefined;
    }

    const progress = Schema.decodeUnknownSync(
      Schema.fromJsonString(progressSchema)
    )(saved.progress);

    return progress.queue.length &&
      progress.queue.every((item) => curriculum.topics.has(item.topicId))
      ? progress
      : undefined;
  } catch {
    return undefined;
  }
};
