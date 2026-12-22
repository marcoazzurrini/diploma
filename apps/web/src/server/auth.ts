import { createAuth, parseAllowedEmails } from "@diploma/auth";
import type { Auth } from "@diploma/auth";
import { createDb } from "@diploma/db";
import { env } from "cloudflare:workers";

const isSet = (value: string | undefined): value is string =>
  value !== undefined && value !== "";

/** The auth instance for one request, or nothing while login is not configured. */
export const authFor = (request: Request): Auth | undefined => {
  const secret = env.BETTER_AUTH_SECRET;
  const clientId = env.GOOGLE_CLIENT_ID;
  const clientSecret = env.GOOGLE_CLIENT_SECRET;

  if (!isSet(secret) || !isSet(clientId) || !isSet(clientSecret)) {
    return undefined;
  }

  return createAuth({
    allowedEmails: parseAllowedEmails(env.ALLOWED_EMAILS),
    baseURL: new URL(request.url).origin,
    db: createDb(env.DB),
    google: { clientId, clientSecret },
    secret,
  });
};

/** What the app shows about the person who is signed in. */
export interface Viewer {
  readonly voiceDiagnostics?: boolean;
  readonly legacyGeneration?: number;
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly image: string | undefined;
}

/** The signed-in user who sent the request, if there is one. */
export const viewerOf = async (
  request: Request,
  includeLegacy = false
): Promise<Viewer | undefined> => {
  const session = await authFor(request)?.api.getSession({
    headers: request.headers,
  });

  if (session === null || session === undefined) {
    return undefined;
  }

  const { email, id, image, name } = session.user;

  const viewer = {
    email,
    id,
    image: image ?? undefined,
    name,
    voiceDiagnostics: id === env.VOICE_TRACE_OWNER_ID,
  };

  if (includeLegacy && id === env.LEGACY_LOG_OWNER_ID) {
    const row = await env.DB.prepare(
      "SELECT generation FROM log_generation WHERE user_id=?"
    )
      .bind(id)
      .first<{ generation: number }>();

    return { ...viewer, legacyGeneration: row?.generation ?? 0 };
  }

  return viewer;
};

/** The id of the signed-in user who sent the request, if there is one. */
export const userIdOf = async (
  request: Request
): Promise<string | undefined> => {
  const viewer = await viewerOf(request);

  return viewer?.id;
};
