import { color, font } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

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

export const Route = createRootRoute({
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
