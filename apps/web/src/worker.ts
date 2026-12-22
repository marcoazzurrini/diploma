import server from "@tanstack/react-start/server-entry";

// Expire shared transcripts even when nobody starts another study session.
export default {
  fetch: server.fetch,
  async scheduled(_event: ScheduledController, env: Env) {
    await env.DB.prepare(
      "DELETE FROM voice_trace WHERE created < unixepoch()-604800"
    ).run();
  },
};
