import type { SyncTransport } from "@diploma/log";
import { Schema } from "effect";
import { useSyncExternalStore } from "react";

import { MAX_BATCH, PullReply, PushReply } from "./log-contract.ts";

const readPush = Schema.decodeUnknownSync(PushReply);
const readPull = Schema.decodeUnknownSync(PullReply);
const listeners = new Set<() => void>();

let status = {
  pending: 0,
  upload: false,
  download: false,
  auth: false,
  last: 0,
};

const update = (patch: Partial<typeof status>) => {
  status = { ...status, ...patch };

  for (const fn of listeners) {
    fn();
  }
};

const subscribe = (fn: () => void) => {
  listeners.add(fn);

  return () => {
    listeners.delete(fn);
  };
};

export const useSyncStatus = () =>
  useSyncExternalStore(
    subscribe,
    () => status,
    () => status
  );

type Send = (path: string, init: RequestInit) => Promise<Response>;

export const syncTransport = (
  owner: string,
  send: Send = fetch,
  online: () => boolean = () => navigator.onLine
): SyncTransport => {
  const request = async (path: string, body?: string): Promise<Response> => {
    if (owner === "local" || !online()) {
      throw new Error("Offline");
    }

    const response = await send(path, {
      method: body === undefined ? "GET" : "POST",
      body: body ?? null,
      signal: AbortSignal.timeout(20_000),
      headers: { "x-diploma-owner": owner, "content-type": "application/json" },
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        update({ auth: true });
      }

      throw new Error("Sync failed");
    }

    update({ auth: false });

    return response;
  };

  return {
    pull: async (from) => {
      try {
        const response = await request(`/api/log?from=${from}`);
        const { entries } = readPull(await response.json());

        update({ download: false, last: Date.now() });

        return entries;
      } catch (error) {
        if (owner !== "local") {
          update({ download: true });
        }

        throw error;
      }
    },
    push: async (entries) => {
      const acks: { entryId: string; sequence: number }[] = [];

      if (owner !== "local") {
        update({ pending: entries.length });
      }

      try {
        for (let i = 0; i < entries.length; i += MAX_BATCH) {
          const batch = entries.slice(i, i + MAX_BATCH);

          // oxlint-disable-next-line no-await-in-loop -- ordered batches, stop at first missing acknowledgement
          const response = await request(
            "/api/log",
            JSON.stringify({ entries: batch })
          );

          // oxlint-disable-next-line no-await-in-loop -- validate before advancing
          const reply = readPush(await response.json());
          const ids = new Set(reply.acks.map((a) => a.entryId));

          if (
            reply.acks.length !== batch.length ||
            ids.size !== batch.length ||
            !batch.every((e) => ids.has(e.entryId))
          ) {
            throw new Error("Incomplete acknowledgement");
          }

          acks.push(...reply.acks);
          update({ pending: entries.length - acks.length });
        }

        update({ upload: false, last: Date.now() });

        return acks;
      } catch (error) {
        if (owner !== "local") {
          update({ upload: true });
        }

        throw error;
      }
    },
  };
};
