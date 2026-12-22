import { CourseId } from "@diploma/course-format";
import { Result, Schema } from "effect";
import { useSyncExternalStore } from "react";

import { ownerKey } from "./account.ts";

/** A session left open is offered again for this long. */
const OFFERED_FOR_MS = 30 * 60_000;

const OpenSession = Schema.Struct({
  /** When the last task of the session was finished. */
  at: Schema.Number,
  courseId: Schema.optionalKey(CourseId),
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

/**
 * The session that was left open less than half an hour before `now`, if any.
 * Finished tasks are already in the log; only the task in progress was lost.
 */
export const useOpenSession = (now: number): OpenSession | undefined => {
  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const parsed = stored === null ? undefined : decode(stored);

  if (parsed === undefined || Result.isFailure(parsed)) {
    return undefined;
  }

  return now - parsed.success.at < OFFERED_FOR_MS ? parsed.success : undefined;
};
