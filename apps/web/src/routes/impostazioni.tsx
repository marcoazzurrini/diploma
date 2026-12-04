import { Button, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useState } from "react";

import { signOut } from "../app/account.ts";
import type { Viewer } from "../app/account.ts";
import { useLearner } from "../app/learner.ts";
import { Shell } from "../components/shell.tsx";

const styles = stylex.create({
  avatar: {
    alignItems: "center",
    backgroundColor: color.tagBlueBg,
    borderRadius: radius.full,
    color: color.tagBlueFg,
    display: "flex",
    flexShrink: 0,
    fontSize: 18,
    fontWeight: 600,
    height: 44,
    justifyContent: "center",
    objectFit: "cover",
    width: 44,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 40,
    maxWidth: 720,
    width: "100%",
  },
  email: { color: color.fgMuted, fontSize: 15, lineHeight: "22px" },
  identity: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    minWidth: 0,
  },
  name: { fontSize: 17, fontWeight: 500, lineHeight: "26px" },
  row: {
    alignItems: "center",
    borderBlockColor: color.border,
    borderBlockStyle: "solid",
    borderBlockWidth: 1,
    display: "flex",
    gap: 16,
    paddingBlock: 20,
  },
  section: { display: "flex", flexDirection: "column", gap: 8 },
});

const Avatar = ({ viewer }: { viewer: Viewer }) =>
  viewer.image === undefined ? (
    <span aria-hidden {...stylex.props(styles.avatar)}>
      {viewer.name.slice(0, 1).toUpperCase()}
    </span>
  ) : (
    <img
      alt=""
      referrerPolicy="no-referrer"
      src={viewer.image}
      {...stylex.props(styles.avatar)}
    />
  );

const Account = ({ viewer }: { viewer: Viewer }) => {
  const [leaving, setLeaving] = useState(false);

  return (
    <div {...stylex.props(styles.row)}>
      <Avatar viewer={viewer} />
      <div {...stylex.props(styles.identity)}>
        <span {...stylex.props(styles.name)}>{viewer.name}</span>
        <span {...stylex.props(styles.email)}>{viewer.email}</span>
      </div>
      <Button
        disabled={leaving}
        onClick={() => {
          setLeaving(true);
          void signOut();
        }}
      >
        <LogOut aria-hidden size={16} />
        Esci
      </Button>
    </div>
  );
};

const Settings = () => {
  const learner = useLearner();
  const { now } = Route.useLoaderData();
  const { viewer } = Route.useRouteContext();

  return (
    <Shell learner={learner} now={now}>
      <div {...stylex.props(styles.column)}>
        <Text variant="h1">Impostazioni</Text>
        {viewer === undefined ? null : (
          <section {...stylex.props(styles.section)}>
            <Text as="h2" variant="title">
              Account
            </Text>
            <Account viewer={viewer} />
          </section>
        )}
      </div>
    </Shell>
  );
};

export const Route = createFileRoute("/impostazioni")({
  component: Settings,
  loader: () => ({ now: Date.now() }),
});
