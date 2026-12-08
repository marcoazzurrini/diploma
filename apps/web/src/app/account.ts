import { passkeyClient } from "@better-auth/passkey/client";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createAuthClient } from "better-auth/react";

import { authFor, viewerOf } from "../server/auth.ts";
import type { Viewer } from "../server/auth.ts";

export type { Viewer } from "../server/auth.ts";

/** Talks to the auth endpoints of this same site. */
export const authClient = createAuthClient({ plugins: [passkeyClient()] });

/** Where the login page lives. Every other page sends strangers here. */
export const LOGIN_PATH = "/accedi";

/** Stands in for a signed-in user on a developer's machine without login settings. */
const LOCAL_VIEWER: Viewer = {
  email: "locale@localhost",
  id: "local",
  image: undefined,
  name: "Locale",
};

const askViewer = createServerFn({ method: "GET" }).handler(
  async (): Promise<Viewer | null> => {
    const request = getRequest();

    // Only a local development server may run without login.
    if (import.meta.env.DEV && authFor(request) === undefined) {
      return LOCAL_VIEWER;
    }

    return (await viewerOf(request)) ?? null;
  }
);

let known: Viewer | undefined;

/**
 * Who is signed in. The browser asks the server once and then remembers the
 * answer, so moving between pages needs no network and works offline.
 */
export const readViewer = async (): Promise<Viewer | undefined> => {
  if (known !== undefined) {
    return known;
  }

  const viewer = (await askViewer()) ?? undefined;

  if (typeof document !== "undefined") {
    known = viewer;
  }

  return viewer;
};

/** Opens Google's account chooser. The browser leaves the app and comes back. */
export const signInWithGoogle = async (): Promise<boolean> => {
  const { error } = await authClient.signIn.social({
    callbackURL: "/",
    errorCallbackURL: LOGIN_PATH,
    provider: "google",
  });

  return error === null;
};

/** How an attempt with a passkey ended. Closing the device prompt is not a failure. */
export type PasskeyOutcome = "done" | "cancelled" | "failed";

/**
 * The codes the passkey client reports when the person closes the device
 * prompt. The last one wraps the browser's own refusal, which is also what a
 * closed prompt looks like.
 */
const CANCELLED = new Set([
  "AUTH_CANCELLED",
  "ERROR_CEREMONY_ABORTED",
  "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
]);

/** What the passkey client reports when a step fails. */
interface PasskeyError {
  readonly status: number;
  readonly code?: string;
}

const outcomeOf = (error: PasskeyError | null): PasskeyOutcome => {
  if (error === null) {
    return "done";
  }

  return error.code !== undefined && CANCELLED.has(error.code)
    ? "cancelled"
    : "failed";
};

/** Whether this browser can create and use passkeys. */
export const supportsPasskeys = (): boolean =>
  "PublicKeyCredential" in globalThis;

/** Asks the device for a passkey of this site and signs in with it. */
export const signInWithPasskey = async (): Promise<PasskeyOutcome> => {
  const { error } = await authClient.signIn.passkey();

  return outcomeOf(error);
};

const DEVICES: readonly (readonly [pattern: RegExp, name: string])[] = [
  [/iPhone/u, "iPhone"],
  [/iPad/u, "iPad"],
  [/Android/u, "Android"],
  [/Macintosh/u, "Mac"],
  [/Windows/u, "Windows"],
  [/Linux/u, "Linux"],
];

/** A short name for the device in use, so passkeys can be told apart in a list. */
export const deviceNameOf = (userAgent: string): string =>
  DEVICES.find(([pattern]) => pattern.test(userAgent))?.[1] ?? "Passkey";

/** Creates a passkey on this device for the signed-in user. */
export const addPasskey = async (): Promise<PasskeyOutcome> => {
  const { error } = await authClient.passkey.addPasskey({
    name: deviceNameOf(navigator.userAgent),
  });

  return outcomeOf(error);
};

/** Removes a passkey from the account. The device may still list it. */
export const deletePasskey = async (id: string): Promise<boolean> => {
  const { error } = await authClient.passkey.deletePasskey({ id });

  return error === null;
};

/** Signs out and reloads on the login page, so nothing of the session stays in memory. */
export const signOut = async (): Promise<void> => {
  await authClient.signOut();
  known = undefined;
  globalThis.location.assign(LOGIN_PATH);
};

let signedIn = false;

/** Whether sync requests may be sent. It follows the login state. */
export const mayTalkToServer = (): boolean => signedIn;

export const setSignedIn = (value: boolean) => {
  signedIn = value;
};
