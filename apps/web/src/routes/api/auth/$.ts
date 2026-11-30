import { createFileRoute } from "@tanstack/react-router";

import { authFor } from "../../../server/auth.ts";

const handle = async ({ request }: { request: Request }) => {
  const auth = authFor(request);

  return auth === undefined
    ? Response.json({ message: "Login is not configured." }, { status: 503 })
    : await auth.handler(request);
};

/** Every Better Auth endpoint: sign in, sign up, sign out, session. */
export const Route = createFileRoute("/api/auth/$")({
  server: { handlers: { GET: handle, POST: handle } },
});
