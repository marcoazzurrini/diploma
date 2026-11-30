import { schema } from "@diploma/db";
import type { Db } from "@diploma/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";

import { hashPassword, verifyPassword } from "./password.ts";

export interface AuthSettings {
  readonly db: Db;
  /** Signs session cookies. At least 32 characters. */
  readonly secret: string;
  /** Origin the app is served from, such as https://example.com. */
  readonly baseURL: string;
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
 * process, so the database handle arrives with each request.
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
                message: "This email is not allowed to create an account.",
              });
            }

            return { data: user };
          },
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      password: { hash: hashPassword, verify: verifyPassword },
    },
    secret: settings.secret,
  });

export type Auth = ReturnType<typeof createAuth>;
