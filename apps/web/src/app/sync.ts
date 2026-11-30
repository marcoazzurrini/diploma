import type { SyncTransport } from "@diploma/log";
import { Schema } from "effect";

import { mayTalkToServer } from "./account.ts";

const PushReply = Schema.Struct({
  acks: Schema.Array(
    Schema.Struct({ entryId: Schema.String, sequence: Schema.Number })
  ),
});

const PullReply = Schema.Struct({
  entries: Schema.Array(
    Schema.Struct({
      data: Schema.String,
      entryId: Schema.String,
      sequence: Schema.Number,
    })
  ),
});

const readPush = Schema.decodeUnknownSync(PushReply);
const readPull = Schema.decodeUnknownSync(PullReply);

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

    return readPull(body).entries;
  },
  push: async (entries) => {
    guard();

    const response = await fetch("/api/log", {
      body: JSON.stringify({ entries }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    ensureOk(response);

    const body: unknown = await response.json();

    return readPush(body).acks;
  },
};
