import { createFileRoute } from "@tanstack/react-router";
import { Result, Schema } from "effect";

import { MAX_BODY, PushBody } from "../../app/log-contract.ts";
import { userIdOf } from "../../server/auth.ts";
import { pullEntries, pushEntries } from "../../server/log.ts";

const decodePush = Schema.decodeUnknownResult(Schema.fromJsonString(PushBody));

const refused = (status: number, message: string) =>
  Response.json({ message }, { status });

/** The answer log of the signed-in user: upload entries, or read them from a sequence on. */
export const Route = createFileRoute("/api/log")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const userId = await userIdOf(request);

        if (userId === undefined) {
          return refused(401, "Sign in to sync.");
        }

        if (request.headers.get("x-diploma-owner") !== userId) {
          return refused(403, "Reload to verify the account.");
        }

        const from = Number(
          new URL(request.url).searchParams.get("from") ?? "0"
        );

        return Number.isSafeInteger(from) && from >= 0
          ? Response.json(await pullEntries(userId, from), {
              headers: { "cache-control": "private, no-store" },
            })
          : refused(400, "`from` must be a whole number.");
      },
      POST: async ({ request }) => {
        const userId = await userIdOf(request);

        if (userId === undefined) {
          return refused(401, "Sign in to sync.");
        }

        if (request.headers.get("x-diploma-owner") !== userId) {
          return refused(403, "Reload to verify the account.");
        }

        if (Number(request.headers.get("content-length")) > MAX_BODY) {
          return refused(413, "Request too large.");
        }

        const raw = await request.text();

        if (raw.length > MAX_BODY) {
          return refused(413, "Request too large.");
        }

        const body = decodePush(raw);

        if (Result.isFailure(body)) {
          return refused(400, "The entries are malformed.");
        }

        const reply = await pushEntries(userId, body.success);

        return Response.json(reply);
      },
    },
  },
});
