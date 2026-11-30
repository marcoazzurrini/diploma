import { ModelGrader, ModelUnavailable } from "@diploma/grading";
import { answerLogLayer, identityLayer } from "@diploma/log";
import { Effect, Layer, ManagedRuntime } from "effect";
import { EventJournal } from "effect/eventlog";

const IDENTITY_KEY = "diploma.identity";

/** Step 4 has no language model yet: every request fails, so answers are self-marked. */
const modelGrader = Layer.succeed(ModelGrader, {
  judge: () => Effect.fail(new ModelUnavailable({ reason: "not configured" })),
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

  return ManagedRuntime.make(Layer.mergeAll(answerLog, modelGrader));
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
