import {
  CodeRunner,
  ModelGrader,
  ModelUnavailable,
  RunnerUnavailable,
} from "@diploma/grading";
import type { Judgement } from "@diploma/grading";
import { answerLogLayer, httpRemoteLayer, identityLayer } from "@diploma/log";
import { Effect, Layer, ManagedRuntime } from "effect";
import { EventJournal } from "effect/eventlog";

import { gradeAnswers } from "./grade.ts";
import { runInSandbox, TooSlow } from "./sandbox.ts";
import { localGeneration, syncTransport } from "./sync.ts";

const IDENTITY_KEY = "diploma.identity";
const LOG_DATABASE = "diploma-log";

/**
 * The IndexedDB database of the current copy of the log. Each generation has
 * its own, so a copy the server has overruled is never read again.
 */
const logDatabase = (): string => {
  const generation = localGeneration();

  return generation === 0 ? LOG_DATABASE : `${LOG_DATABASE}-${generation}`;
};

/**
 * Deletes the copies of the log that the server has overruled. The log is
 * right without this, so a browser that cannot list its databases skips it.
 */
const dropOldLogs = async (current: string) => {
  const databases = await indexedDB.databases().catch(() => []);

  for (const { name } of databases) {
    if (
      name !== undefined &&
      name !== current &&
      name.startsWith(LOG_DATABASE)
    ) {
      indexedDB.deleteDatabase(name);
    }
  }
};

const unreachable = (reason: string) => new ModelUnavailable({ reason });

/**
 * Sends the answers code cannot judge to the server, which asks the language
 * model. Offline, it fails at once so the learner is not kept waiting.
 */
const modelGrader = Layer.succeed(ModelGrader, {
  judge: (asked) => {
    const [first, ...rest] = asked;

    if (first === undefined || !navigator.onLine) {
      return Effect.fail(unreachable("offline"));
    }

    return Effect.tryPromise({
      catch: () => unreachable("request failed"),
      try: async () =>
        await gradeAnswers({ data: { asked: [first, ...rest] } }),
    }).pipe(
      Effect.flatMap((reply) =>
        reply._tag === "Graded"
          ? Effect.succeed(reply.judgements)
          : Effect.fail(unreachable(reply.reason))
      )
    );
  },
});

const endless: Judgement = {
  correct: false,
  grader: "code",
  reason: "Il codice non finisce mai. Controlla i cicli.",
};

/**
 * Judges code by running it in the sandbox worker. Code that does not end is
 * wrong; a sandbox that does not load is nobody's answer.
 */
const codeRunner = Layer.succeed(CodeRunner, {
  judge: (check, answer) =>
    Effect.tryPromise({
      catch: (error) =>
        error instanceof TooSlow
          ? error
          : new RunnerUnavailable({ reason: String(error) }),
      try: async (): Promise<Judgement> => ({
        ...(await runInSandbox({ _tag: "Judge", answer, check })),
        grader: "code",
      }),
    }).pipe(Effect.catchTag("TooSlow", () => Effect.succeed(endless))),
});

const makeRuntime = () => {
  const identity = identityLayer(
    localStorage.getItem(IDENTITY_KEY) ?? undefined,
    (encoded) => {
      localStorage.setItem(IDENTITY_KEY, encoded);
    }
  );

  const database = logDatabase();

  void dropOldLogs(database);

  const answerLog = answerLogLayer(
    EventJournal.layerIndexedDb({ database })
  ).pipe(Layer.provide(identity));

  // Entries reach the server within this long of being written, and entries
  // from another device arrive within the same time.
  const synced = httpRemoteLayer(syncTransport, "15 seconds").pipe(
    Layer.provideMerge(answerLog)
  );

  return ManagedRuntime.make(Layer.mergeAll(synced, modelGrader, codeRunner));
};

export type AppRuntime = ReturnType<typeof makeRuntime>;

let runtime: AppRuntime | undefined;

/**
 * The one Effect runtime of the browser tab. It owns the answer log, which
 * lives in IndexedDB, so it must not be created on the server.
 */
export const appRuntime = (): AppRuntime => {
  runtime ??= makeRuntime();

  return runtime;
};
