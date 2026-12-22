import { reserveSpeechRequest } from "@diploma/db";
import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";

import { userIdOf } from "../../server/auth.ts";
import { speechRequest } from "../../server/speech.ts";

export const Route = createFileRoute("/api/speech")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (request.headers.get("x-diploma-speech") !== "1") {
          return new Response(null, { status: 403 });
        }

        const owner = await userIdOf(request);

        if (owner === undefined) {
          return new Response(null, { status: 401 });
        }

        if (
          env.ELEVENLABS_API_KEY === undefined ||
          !env.ELEVENLABS_API_KEY.trim()
        ) {
          return new Response(null, { status: 503 });
        }

        const usage = await env.DB.prepare(reserveSpeechRequest)
          .bind(owner, 200)
          .first();

        if (!usage) {
          return new Response(null, { status: 429 });
        }

        return await speechRequest(
          request,
          env.ELEVENLABS_API_KEY,
          env.ELEVENLABS_VOICE_ID ?? "JBFqnCBsd6RMkjVDRZzb"
        );
      },
    },
  },
});
