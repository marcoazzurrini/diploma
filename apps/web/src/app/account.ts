import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createAuthClient } from "better-auth/react";

import { authFor, viewerOf } from "../server/auth.ts";
import type { Viewer } from "../server/auth.ts";

export type { Viewer } from "../server/auth.ts";

/** Talks to the auth endpoints of this same site. */
export const authClient = createAuthClient();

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
