import { createFileRoute } from "@tanstack/react-router";
import { Result, Schema } from "effect";

import { userIdOf } from "../../server/auth.ts";
import { pullEntries, pushEntries, PushBody } from "../../server/log.ts";

const decodePush = Schema.decodeUnknownResult(PushBody);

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

        const from = Number(
          new URL(request.url).searchParams.get("from") ?? "0"
        );

        return Number.isSafeInteger(from) && from >= 0
          ? Response.json(await pullEntries(userId, from))
          : refused(400, "`from` must be a whole number.");
      },
      POST: async ({ request }) => {
        const userId = await userIdOf(request);

        if (userId === undefined) {
          return refused(401, "Sign in to sync.");
        }

        const body = decodePush(await request.json());

        if (Result.isFailure(body)) {
          return refused(400, "The entries are malformed.");
        }

        const reply = await pushEntries(userId, body.success);

        // 409 tells the device that its copy of the log is out of date.
        return Response.json(reply, { status: "acks" in reply ? 200 : 409 });
      },
    },
  },
});
