import { expect, test } from "bun:test";

import { Schema } from "effect";

import { PushBody } from "./log-contract.ts";
import { syncTransport } from "./sync.ts";

const read = Schema.decodeUnknownSync(Schema.fromJsonString(PushBody));

const backlog = Array.from({ length: 501 }, (_, index) => ({
  data: "YQ==",
  entryId: String(index),
}));

test("offline backlog is bounded and safely retries a lost reply", async () => {
  const stored = new Set<string>();
  let interrupted = true;

  const transport = syncTransport(
    "alice",
    async (_path, init) => {
      await Promise.resolve();
      expect(new Headers(init.headers).get("x-diploma-owner")).toBe("alice");
      const { entries } = read(init.body);
      expect(entries.length * 3).toBeLessThanOrEqual(100);

      for (const entry of entries) {
        stored.add(entry.entryId);
      }

      if (interrupted && stored.size > 30) {
        interrupted = false;

        return Response.json({ acks: [] });
      }

      return Response.json({
        acks: entries.map(({ entryId }) => ({
          entryId,
          sequence: Number(entryId) + 1,
        })),
      });
    },
    () => true
  );

  let failure = "";

  try {
    await transport.push(backlog);
  } catch (error) {
    if (error instanceof Error) {
      failure = error.message;
    }
  }

  expect(failure).toBe("Incomplete acknowledgement");
  expect(stored.size).toBe(60);
  expect(await transport.push(backlog)).toHaveLength(501);
  expect(stored.size).toBe(501);
});
