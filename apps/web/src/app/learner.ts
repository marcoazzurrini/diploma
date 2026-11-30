import { createMemoryScheduler, replay } from "@diploma/core";
import type {
  LearnerEvent,
  LearnerState,
  MemoryScheduler,
} from "@diploma/core";
import { AnswerLog } from "@diploma/log";
import { Effect } from "effect";
import { useSyncExternalStore } from "react";

import { curriculum } from "./courses.ts";
import { appRuntime } from "./runtime.ts";

/** Retries of a failed save: one every five seconds, three times. */
const RETRY_MS = 5000;
const MAX_RETRIES = 3;

export type Learner =
  | { readonly status: "loading" }
  | { readonly status: "failed" }
  | {
      readonly status: "ready";
      readonly events: readonly LearnerEvent[];
      readonly state: LearnerState;
      readonly scheduler: MemoryScheduler;
      /** An answer could not be written to the log yet. It is kept and retried. */
      readonly saveFailed: boolean;
    };

const LOADING: Learner = { status: "loading" };

let learner: Learner = LOADING;
let scheduler: MemoryScheduler | undefined;
let logged: readonly LearnerEvent[] = [];
let unsaved: readonly LearnerEvent[] = [];
let saveFailed = false;
let retries = 0;
let started = false;
const listeners = new Set<() => void>();

const publish = () => {
  if (scheduler !== undefined) {
    const events = [...logged, ...unsaved];

    learner = {
      events,
      saveFailed,
      scheduler,
      state: replay(curriculum, scheduler, events),
      status: "ready",
    };
  }

  for (const listener of listeners) {
    listener();
  }
};

const readEvents = Effect.gen(function* () {
  const log = yield* AnswerLog;

  return yield* log.events;
});

const writeEvent = (event: LearnerEvent) =>
  Effect.gen(function* () {
    const log = yield* AnswerLog;

    yield* log.record(event);
  });

const listen = (listener: () => void) =>
  Effect.gen(function* () {
    const log = yield* AnswerLog;

    return log.onArrival(listener);
  });

const readLog = async () => await appRuntime().runPromise(readEvents);

const reload = async () => {
  logged = await readLog();
  publish();
};

const save = async (event: LearnerEvent) => {
  try {
    await appRuntime().runPromise(writeEvent(event));
    unsaved = unsaved.filter((entry) => entry !== event);
    saveFailed = unsaved.length > 0 && saveFailed;
    retries = 0;
    await reload();
  } catch {
    saveFailed = true;
    publish();

    if (retries < MAX_RETRIES) {
      retries += 1;
      setTimeout(retrySaves, RETRY_MS);
    }
  }
};

/** Tries again to write every answer that is not in the log yet. */
export const retrySaves = () => {
  for (const event of unsaved) {
    void save(event);
  }
};

/**
 * Adds an event. The screen sees it at once; the write to the log follows,
 * and an answer is never dropped if that write fails.
 */
export const record = (event: LearnerEvent) => {
  unsaved = [...unsaved, event];
  publish();
  void save(event);
};

const start = async () => {
  try {
    scheduler = await createMemoryScheduler();
    logged = await readLog();

    await appRuntime().runPromise(
      listen(() => {
        void reload();
      })
    );

    publish();
  } catch {
    learner = { status: "failed" };
    publish();
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  if (!started) {
    started = true;
    void start();
  }

  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => learner;

/**
 * The learner as it is this instant. An event handler uses it to see the
 * effect of an event it has just recorded, before React renders again.
 */
export const readLearner = (): Learner => learner;
const getServerSnapshot = () => LOADING;

/** The learner state, rebuilt from the answer log. It is `loading` on the server. */
export const useLearner = (): Learner =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
