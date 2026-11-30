import { color, font } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { useEffect } from "react";
import type { ReactNode } from "react";

import { authClient, setSignedIn } from "../app/account.ts";

import appCss from "../styles.css?url";

const styles = stylex.create({
  body: {
    backgroundColor: color.bgSubtle,
    color: color.fg,
    fontFamily: font.sans,
    minHeight: "100dvh",
  },
});

const RootDocument = ({ children }: { children: ReactNode }) => (
  <html lang="it">
    <head>
      <HeadContent />
    </head>
    <body {...stylex.props(styles.body)}>
      {children}
      <Scripts />
    </body>
  </html>
);

/**
 * Lets sync run only while someone is signed in. It draws nothing; it keeps
 * the sync transport informed of the login state.
 */
const Root = () => {
  const session = authClient.useSession();
  const signedIn = session.data !== null && session.data !== undefined;

  useEffect(() => {
    setSignedIn(signedIn);
  }, [signedIn]);

  return <Outlet />;
};

export const Route = createRootRoute({
  component: Root,
  head: () => ({
    links: [{ href: appCss, rel: "stylesheet" }],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { title: "Diploma" },
    ],
  }),
  shellComponent: RootDocument,
});
