import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";

import { userIdOf } from "../../server/auth.ts";
import { decodeTrace } from "../../voice/trace.ts";

const record = async (request: Request) => {
  if (request.headers.get("x-diploma-speech") !== "1") {
    return new Response(null, { status: 403 });
  }

  const owner = await userIdOf(request);

  if (owner === undefined) {
    return new Response(null, { status: 401 });
  }

  const shared = request.headers.get("x-diploma-transcript") === "1";

  if (
    shared &&
    (owner !== env.VOICE_TRACE_OWNER_ID ||
      request.headers.get("x-diploma-owner") !== owner)
  ) {
    return new Response(null, { status: 403 });
  }

  const bytes = Number(request.headers.get("content-length"));

  if (!bytes || bytes > (shared ? 32_000 : 8192)) {
    return new Response(null, { status: 413 });
  }

  const decoded = decodeTrace(await request.text(), shared);

  if (!decoded) {
    return new Response(null, { status: 400 });
  }

  const { id, events } = decoded;
  const first = events.at(0);

  if (!first || events.length > 40 || !/^[a-f0-9-]{36}$/u.test(id)) {
    return new Response(null, { status: 400 });
  }

  await env.DB.batch([
    env.DB.prepare(
      "DELETE FROM voice_trace WHERE created < unixepoch()-604800"
    ),
    env.DB.prepare(`INSERT OR IGNORE INTO voice_trace(user_id, session_id, seq, events)
    SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM voice_trace WHERE user_id=? AND created>unixepoch()-86400)<2000`).bind(
      owner,
      id,
      first.seq,
      JSON.stringify(events),
      owner
    ),
  ]);

  return new Response(null, { status: 204 });
};

export const Route = createFileRoute("/api/voice-trace")({
  server: { handlers: { POST: async ({ request }) => await record(request) } },
});
