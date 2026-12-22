import { CourseId } from "@diploma/course-format";
import { Result, Schema } from "effect";
import { useSyncExternalStore } from "react";

import { ownerKey } from "./account.ts";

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

export const useOpenSession = (): OpenSession | undefined => {
  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const parsed = stored === null ? undefined : decode(stored);

  if (parsed === undefined || Result.isFailure(parsed)) {
    return undefined;
  }

  return parsed.success;
};
