import { createAuth, parseAllowedEmails } from "@diploma/auth";
import type { Auth } from "@diploma/auth";
import { createDb } from "@diploma/db";
import { env } from "cloudflare:workers";

/** The auth instance for one request, or nothing while no secret is configured. */
export const authFor = (request: Request): Auth | undefined => {
  const secret = env.BETTER_AUTH_SECRET;

  if (secret === undefined || secret === "") {
    return undefined;
  }

  return createAuth({
    allowedEmails: parseAllowedEmails(env.ALLOWED_EMAILS),
    baseURL: new URL(request.url).origin,
    db: createDb(env.DB),
    secret,
  });
};

/** The id of the signed-in user who sent the request, if there is one. */
export const userIdOf = async (
  request: Request
): Promise<string | undefined> => {
  const session = await authFor(request)?.api.getSession({
    headers: request.headers,
  });

  return session?.user.id;
};
