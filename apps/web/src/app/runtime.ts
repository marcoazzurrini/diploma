import {
  CodeRunner,
  ModelGrader,
  ModelUnavailable,
  RunnerUnavailable,
} from "@diploma/grading";
import type { Judgement } from "@diploma/grading";
import {
  answerLogLayer,
  httpRemoteLayer,
  identityLayer,
  restoreJournal,
} from "@diploma/log";
import { Effect, Layer, ManagedRuntime } from "effect";
import { EventJournal } from "effect/eventlog";

import { ownerId, ownerKey } from "./account.ts";
import { gradeAnswers } from "./grade.ts";
import { runInSandbox, TooSlow } from "./sandbox.ts";
import { syncTransport } from "./sync.ts";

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
    localStorage.getItem(ownerKey("identity")) ?? undefined,
    (encoded) => {
      localStorage.setItem(ownerKey("identity"), encoded);
    }
  );

  const database = ownerKey("log");

  const transport = syncTransport(ownerId());
  const journal = EventJournal.layerIndexedDb({ database });
  const readyKey = ownerKey("restored");

  const prepared = Layer.effect(
    EventJournal.EventJournal,
    Effect.gen(function* () {
      const store = yield* EventJournal.EventJournal;

      if (ownerId() !== "local" && localStorage.getItem(readyKey) !== "yes") {
        yield* restoreJournal(transport);
        localStorage.setItem(readyKey, "yes");
      }

      return store;
    })
  ).pipe(Layer.provide(journal));

  const answerLog = answerLogLayer(prepared).pipe(Layer.provide(identity));

  const synced = httpRemoteLayer(transport, "15 seconds").pipe(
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
