import { passkey } from "@better-auth/passkey";
import { schema } from "@diploma/db";
import type { Db } from "@diploma/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";

/**
 * The error code the login page receives when a Google account is not on the
 * list of allowed emails.
 */
export const EMAIL_NOT_ALLOWED = "email_not_allowed";

export interface AuthSettings {
  readonly db: Db;
  /** Signs session cookies. At least 32 characters. */
  readonly secret: string;
  /** Origin the app is served from, such as https://example.com. */
  readonly baseURL: string;
  /** The OAuth client of the app in Google Cloud. */
  readonly google: {
    readonly clientId: string;
    readonly clientSecret: string;
  };
  /**
   * Emails that may create an account. The app is for one learner, so an
   * empty list means nobody can sign up.
   */
  readonly allowedEmails: readonly string[];
}

/** Reads a comma-separated list of emails, as it is kept in a Worker setting. */
export const parseAllowedEmails = (
  value: string | undefined
): readonly string[] =>
  (value ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email !== "");

/**
 * Builds the auth instance for one request. A Worker has no long-lived
 * process, so the database handle arrives with each request. Google is the
 * way to create an account: the app keeps no passwords. A signed-in user can
 * add passkeys and sign in with them afterwards.
 */
export const createAuth = (settings: AuthSettings) =>
  betterAuth({
    appName: "Diploma",
    baseURL: settings.baseURL,
    database: drizzleAdapter(settings.db, { provider: "sqlite", schema }),
    databaseHooks: {
      user: {
        create: {
          // oxlint-disable-next-line require-await -- Better Auth expects this hook to return a promise
          before: async (user) => {
            if (!settings.allowedEmails.includes(user.email.toLowerCase())) {
              throw new APIError("FORBIDDEN", {
                code: EMAIL_NOT_ALLOWED,
                message: "This email is not allowed to create an account.",
              });
            }

            return { data: user };
          },
        },
      },
    },
    plugins: [
      // A passkey belongs to one host name, so it follows the address of the app.
      passkey({
        rpID: new URL(settings.baseURL).hostname,
        rpName: "Diploma",
      }),
    ],
    secret: settings.secret,
    socialProviders: {
      google: {
        clientId: settings.google.clientId,
        clientSecret: settings.google.clientSecret,
        // Always show the account chooser, so a refused account can be swapped.
        prompt: "select_account",
      },
    },
  });

export type Auth = ReturnType<typeof createAuth>;
