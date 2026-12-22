import { readHistory, upload } from "@diploma/log";
import { Effect } from "effect";
import { EventJournal } from "effect/eventlog";

import { ownerId } from "./account.ts";
import { syncTransport } from "./sync.ts";

// Do not infer the owner of the previous, unscoped journal. The operator
// designates an account and the learner chooses the device in Settings.
export const recoverLegacy = async (generation: number) => {
  if (
    Number(localStorage.getItem("diploma.log.generation") ?? 0) !== generation
  ) {
    throw new Error("Superseded log");
  }

  const database =
    generation === 0 ? "diploma-log" : `diploma-log-${generation}`;

  const databases = await indexedDB.databases();

  if (!databases.some((row) => row.name === database)) {
    throw new Error("No matching journal");
  }

  const transport = syncTransport(ownerId());
  await Effect.runPromise(
    Effect.gen(function* () {
      const journal = yield* EventJournal.EventJournal;
      const entries = yield* journal.entries;
      yield* readHistory(entries);
      yield* upload(transport, entries);
    }).pipe(Effect.provide(EventJournal.layerIndexedDb({ database })))
  );
};
