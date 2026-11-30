import { createAuthClient } from "better-auth/react";

/** Talks to the auth endpoints of this same site. */
export const authClient = createAuthClient();

let signedIn = false;

/** Whether sync requests may be sent. It follows the login state. */
export const mayTalkToServer = (): boolean => signedIn;

export const setSignedIn = (value: boolean) => {
  signedIn = value;
};
