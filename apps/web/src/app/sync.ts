import type { SyncTransport } from "@diploma/log";
import { Schema } from "effect";

import { mayTalkToServer } from "./account.ts";

const PushReply = Schema.Struct({
  acks: Schema.Array(
    Schema.Struct({ entryId: Schema.String, sequence: Schema.Number })
  ),
});

const StaleReply = Schema.Struct({ generation: Schema.Number });

const PullReply = Schema.Struct({
  entries: Schema.Array(
    Schema.Struct({
      data: Schema.String,
      entryId: Schema.String,
      sequence: Schema.Number,
    })
  ),
  generation: Schema.Number,
});

const readPush = Schema.decodeUnknownSync(PushReply);
const readPull = Schema.decodeUnknownSync(PullReply);
const readStale = Schema.decodeUnknownSync(StaleReply);

const GENERATION_KEY = "diploma.log.generation";
const STALE_STATUS = 409;

/**
 * The generation of the log copy this browser holds. The server raises its
 * own number when it removes entries; the two differ until this browser
 * starts a fresh copy.
 */
export const localGeneration = (): number =>
  Number(localStorage.getItem(GENERATION_KEY) ?? "0");

/**
 * Follows the server after it removed entries: this browser's copy of the log
 * is left behind, and the page loads again to read the server's log from the
 * start. The server has the last word on what the log holds.
 */
const startOver = (generation: number): never => {
  localStorage.setItem(GENERATION_KEY, String(generation));
  globalThis.location.reload();

  throw new Error("the log on this device was out of date");
};

const guard = () => {
  if (!mayTalkToServer() || !navigator.onLine) {
    throw new Error("sync is off");
  }
};

const ensureOk = (response: Response) => {
  if (!response.ok) {
    throw new Error(`sync failed with status ${response.status}`);
  }
};

/**
 * The sync requests of this app. While nobody is signed in, or the device is
 * offline, they fail at once without touching the network; the log simply
 * tries again later.
 */
export const syncTransport: SyncTransport = {
  pull: async (fromSequence) => {
    guard();

    const response = await fetch(`/api/log?from=${fromSequence}`);

    ensureOk(response);

    const body: unknown = await response.json();
    const { entries, generation } = readPull(body);

    return generation === localGeneration() ? entries : startOver(generation);
  },
  push: async (entries) => {
    guard();

    const response = await fetch("/api/log", {
      body: JSON.stringify({ entries, generation: localGeneration() }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    if (response.status === STALE_STATUS) {
      const stale: unknown = await response.json();

      return startOver(readStale(stale).generation);
    }

    ensureOk(response);

    const body: unknown = await response.json();

    return readPush(body).acks;
  },
};
