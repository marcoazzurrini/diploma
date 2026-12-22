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
      readonly refreshFailed: boolean;
    };

const LOADING: Learner = { status: "loading" };

let learner: Learner = LOADING;
let scheduler: MemoryScheduler | undefined;
let logged: LearnerEvent[] = [];
let unsaved: readonly LearnerEvent[] = [];
let saveFailed = false;
let refreshFailed = false;
let retries = 0;
let started = false;
const listeners = new Set<() => void>();

const publish = () => {
  if (scheduler !== undefined) {
    const events = [...logged, ...unsaved];

    learner = {
      events,
      saveFailed,
      refreshFailed,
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

let busy = false;
let dirty = false;
let timer: ReturnType<typeof setTimeout> | undefined;

const warn = (event: BeforeUnloadEvent) => {
  event.preventDefault();
};

// One writer and one reader share a queue. Once an append commits, a failed
// projection refresh must never enqueue the same events for another append.
const drain = async () => {
  if (busy || !scheduler) {
    return;
  }

  busy = true;
  clearTimeout(timer);

  try {
    while (unsaved.length || dirty) {
      if (unsaved.length) {
        const batch = unsaved;
        // oxlint-disable-next-line no-await-in-loop -- preserve the journal order
        await appRuntime().runPromise(
          Effect.gen(function* () {
            const log = yield* AnswerLog;
            yield* log.recordMany(batch);
          })
        );
        logged.push(...batch);
        unsaved = unsaved.slice(batch.length);
        saveFailed = false;

        if (!unsaved.length) {
          globalThis.removeEventListener("beforeunload", warn);
        }
      } else {
        dirty = false;
        // oxlint-disable-next-line no-await-in-loop -- only read after the preceding commit
        const fresh = await appRuntime().runPromise(readEvents);
        logged = [...fresh];
        refreshFailed = false;
        publish();
      }
    }

    retries = 0;

    if (
      learner.status === "ready" &&
      (learner.saveFailed || learner.refreshFailed)
    ) {
      publish();
    }
  } catch {
    if (unsaved.length) {
      saveFailed = true;
    } else {
      refreshFailed = true;
    }

    dirty = true;

    if (retries < MAX_RETRIES) {
      retries += 1;
      timer = setTimeout(retrySaves, RETRY_MS);
    }

    publish();
  } finally {
    busy = false;
  }
};

export const retrySaves = () => {
  void drain();
};

export const recordMany = (events: readonly LearnerEvent[]) => {
  if (!events.length) {
    return;
  }

  globalThis.addEventListener("beforeunload", warn);
  unsaved = [...unsaved, ...events];
  publish();
  retrySaves();
};

export const record = (event: LearnerEvent) => {
  recordMany([event]);
};

const start = async () => {
  try {
    const ready = await createMemoryScheduler();
    const runtime = appRuntime();
    await runtime.runPromise(
      Effect.gen(function* () {
        const log = yield* AnswerLog;
        log.onArrival((source) => {
          if (source === "remote") {
            dirty = true;
            retrySaves();
          }
        });
      })
    );
    logged = [...(await runtime.runPromise(readEvents))];
    scheduler = ready;
    publish();
    retrySaves();
  } catch {
    scheduler = undefined;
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
