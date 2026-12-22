import { color, font } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  redirect,
} from "@tanstack/react-router";
import { useEffect } from "react";
import type { ReactNode } from "react";

import {
  LOGIN_PATH,
  readViewer,
  bindViewer,
  observeOwner,
} from "../app/account.ts";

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
      {import.meta.env.DEV && (
        <link href="/virtual:stylex.css" rel="stylesheet" />
      )}
    </head>
    <body {...stylex.props(styles.body)}>
      {children}
      <Scripts />
    </body>
  </html>
);

const Root = () => {
  const { viewer } = Route.useRouteContext();
  // Hydration can reuse the server's route data without calling readViewer.
  bindViewer(viewer);
  useEffect(observeOwner, []);

  return <Outlet />;
};

export const Route = createRootRoute({
  /**
   * The whole app is private. Every page asks who is signed in, and a
   * stranger is sent to the login page before anything else loads.
   */
  beforeLoad: async ({ location }) => {
    const viewer = await readViewer();
    const onLogin = location.pathname === LOGIN_PATH;

    if (viewer === undefined && !onLogin) {
      // oxlint-disable-next-line typescript/only-throw-error -- the router's redirect is a value made to be thrown
      throw redirect({ to: LOGIN_PATH });
    }

    if (viewer !== undefined && onLogin) {
      // oxlint-disable-next-line typescript/only-throw-error -- the router's redirect is a value made to be thrown
      throw redirect({ to: "/" });
    }

    return { viewer };
  },
  component: Root,
  head: () => ({
    links: [{ href: appCss, rel: "stylesheet" }],
    scripts: import.meta.env.DEV
      ? [{ src: "/@id/virtual:stylex:runtime", type: "module" }]
      : [],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { title: "Diploma" },
    ],
  }),
  shellComponent: RootDocument,
});
