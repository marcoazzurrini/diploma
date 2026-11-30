import { ModelGrader, ModelUnavailable } from "@diploma/grading";
import { answerLogLayer, httpRemoteLayer, identityLayer } from "@diploma/log";
import { Effect, Layer, ManagedRuntime } from "effect";
import { EventJournal } from "effect/eventlog";

import { gradeAnswers } from "./grade.ts";
import { syncTransport } from "./sync.ts";

const IDENTITY_KEY = "diploma.identity";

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

const makeRuntime = () => {
  const identity = identityLayer(
    localStorage.getItem(IDENTITY_KEY) ?? undefined,
    (encoded) => {
      localStorage.setItem(IDENTITY_KEY, encoded);
    }
  );

  const answerLog = answerLogLayer(
    EventJournal.layerIndexedDb({ database: "diploma-log" })
  ).pipe(Layer.provide(identity));

  // Entries reach the server within this long of being written, and entries
  // from another device arrive within the same time.
  const synced = httpRemoteLayer(syncTransport, "15 seconds").pipe(
    Layer.provideMerge(answerLog)
  );

  return ManagedRuntime.make(Layer.mergeAll(synced, modelGrader));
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
