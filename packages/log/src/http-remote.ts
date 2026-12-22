import { Data, Effect, Layer, Queue, Schedule, Schema } from "effect";
import { EventJournal, EventLog, EventLogRemote } from "effect/eventlog";

/** One log entry as it travels: its id and its encoded bytes as base64. */
export interface WireEntry {
  readonly entryId: string;
  readonly data: string;
}

/** The two requests a sync server answers. The caller supplies them, so this module knows no URL. */
export interface SyncTransport {
  /** Uploads entries and returns the sequence the server gave each one. */
  readonly push: (
    entries: readonly WireEntry[]
  ) => Promise<
    readonly { readonly entryId: string; readonly sequence: number }[]
  >;
  /** Reads the entries the server holds from a sequence on, oldest first. */
  readonly pull: (
    fromSequence: number
  ) => Promise<readonly (WireEntry & { readonly sequence: number })[]>;
}

/** A sync request failed. The log keeps the entries and tries again. */
class SyncFailed extends Data.TaggedError("SyncFailed")<{
  readonly cause: unknown;
}> {}

const toBase64 = (bytes: Uint8Array): string => {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCodePoint(byte);
  }

  return btoa(binary);
};

const fromBase64 = (text: string): Uint8Array<ArrayBuffer> => {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.codePointAt(index) ?? 0;
  }

  return bytes;
};

/**
 * Identifies the server to the journal, which remembers per remote what it
 * has sent and received. Every device talks to the one server, so it is fixed.
 */
const SERVER_ID = Schema.decodeUnknownSync(EventJournal.RemoteId)(
  new Uint8Array([
    100, 105, 112, 108, 111, 109, 97, 45, 115, 121, 110, 99, 45, 118, 49, 0,
  ])
);

const remoteError = (method: string) => (cause: unknown) =>
  new EventLogRemote.EventLogRemoteError({ cause, method });

export const upload = (
  transport: SyncTransport,
  entries: readonly EventJournal.Entry[]
) =>
  Effect.gen(function* () {
    const encoded = yield* EventJournal.Entry.encodeArray(entries);

    const acks = yield* Effect.tryPromise({
      catch: (cause) => new SyncFailed({ cause }),
      try: async () =>
        await transport.push(
          entries.map((entry, index) => ({
            data: toBase64(encoded[index] ?? new Uint8Array()),
            entryId: entry.idString,
          }))
        ),
    });

    const sequenceOf = new Map(acks.map((ack) => [ack.entryId, ack.sequence]));

    return entries.flatMap((entry) => {
      const sequence = sequenceOf.get(entry.idString);

      return sequence === undefined ? [] : [{ entryId: entry.id, sequence }];
    });
  }).pipe(Effect.mapError(remoteError("write")));

/** Reads one page of entries from the server and decodes them. */
const download = (transport: SyncTransport, fromSequence: number) =>
  Effect.gen(function* () {
    const rows = yield* Effect.tryPromise({
      catch: (cause) => new SyncFailed({ cause }),
      try: async () => await transport.pull(fromSequence),
    });

    const entries = yield* EventJournal.Entry.decodeArray(
      rows.map((row) => fromBase64(row.data))
    );

    return rows.flatMap((row, index) => {
      const entry = entries[index];

      return entry === undefined
        ? []
        : [
            new EventJournal.RemoteEntry({
              entry,
              remoteSequence: row.sequence,
            }),
          ];
    });
  });

/**
 * A remote replica reached over plain HTTP. Local entries are uploaded as the
 * event log hands them over; the server is polled for entries from other
 * devices. A failed request is not an error for the learner: it is retried at
 * the next poll, and nothing is lost in between.
 */
export const httpRemoteLayer = (
  transport: SyncTransport,
  pollEvery: `${number} seconds`
) =>
  Layer.effectDiscard(
    Effect.gen(function* () {
      const registry = yield* EventLog.Registry;

      yield* registry.registerRemote({
        changes: ({ startSequence }) =>
          Effect.gen(function* () {
            const queue = yield* Queue.unbounded<
              EventJournal.RemoteEntry,
              EventLogRemote.EventLogRemoteError
            >();

            let cursor = startSequence;

            const poll = Effect.gen(function* () {
              let page = yield* download(transport, cursor);

              while (page.length > 0) {
                Queue.offerAllUnsafe(queue, page);
                cursor = (page.at(-1)?.remoteSequence ?? cursor) + 1;
                page = yield* download(transport, cursor);
              }
            }).pipe(Effect.ignore);

            yield* poll.pipe(
              Effect.repeat(Schedule.spaced(pollEvery)),
              Effect.forkScoped
            );

            return queue;
          }),
        id: SERVER_ID,
        whenAuthenticated: (effect) => effect,
        write: ({ entries }) => upload(transport, entries),
      });
    })
  );

// A new browser must finish its first pull before offering placement tests.
// Commit each page separately so an interrupted download resumes at the
// journal checkpoint. The regular remote starts after this effect completes.
export const restoreJournal = (transport: SyncTransport) =>
  Effect.gen(function* () {
    const journal = yield* EventJournal.EventJournal;
    let cursor = yield* journal.nextRemoteSequence(SERVER_ID);
    let page = yield* download(transport, cursor);

    while (page.length > 0) {
      const next = (page.at(-1)?.remoteSequence ?? cursor) + 1;

      if (next <= cursor) {
        throw new Error("Sync cursor did not advance");
      }

      yield* journal.writeFromRemote({
        remoteId: SERVER_ID,
        entries: page,
        effect: () => Effect.void,
      });
      cursor = next;
      page = yield* download(transport, cursor);
    }
  });
