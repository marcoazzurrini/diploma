import { useSyncExternalStore } from "react";

import { supportsPasskeys } from "./account.ts";

// Support never changes while the page is open, so there is nothing to listen to.
const subscribe = () => () => {
  // Nothing to stop listening to.
};

const onServer = () => false;

/**
 * Whether this browser can use passkeys. The server cannot know, so it
 * answers no and the browser corrects the answer after loading.
 */
export const usePasskeySupport = (): boolean =>
  useSyncExternalStore(subscribe, supportsPasskeys, onServer);
