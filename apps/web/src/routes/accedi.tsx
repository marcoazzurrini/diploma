import { EMAIL_NOT_ALLOWED } from "@diploma/auth";
import { Callout, Card, Text } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute } from "@tanstack/react-router";
import { Option, Schema } from "effect";
import {
  CircleAlert,
  GraduationCap,
  KeyRound,
  LoaderCircle,
  WifiOff,
} from "lucide-react";
import { useState } from "react";

import { signInWithGoogle, signInWithPasskey } from "../app/account.ts";
import { usePasskeySupport } from "../app/use-passkey-support.ts";
import { GoogleMark } from "../components/google-mark.tsx";

const spin = stylex.keyframes({ to: { rotate: "360deg" } });

const styles = stylex.create({
  button: {
    alignItems: "center",
    backgroundColor: { ":hover": color.bgHover, default: color.bg },
    borderColor: color.borderStrong,
    borderRadius: radius.full,
    borderStyle: "solid",
    borderWidth: 1,
    color: { ":disabled": color.fgSubtle, default: color.fg },
    cursor: { ":disabled": "default", default: "pointer" },
    display: "flex",
    fontFamily: font.sans,
    fontSize: 17,
    fontWeight: 500,
    gap: 12,
    height: 52,
    justifyContent: "center",
    outlineColor: color.focus,
    outlineOffset: 2,
    outlineStyle: { ":focus-visible": "solid", default: "none" },
    outlineWidth: 3,
  },
  actions: { display: "flex", flexDirection: "column", gap: 12 },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 28,
    maxWidth: 440,
    padding: 40,
    width: "100%",
  },
  head: { display: "flex", flexDirection: "column", gap: 20 },
  mark: {
    alignItems: "center",
    backgroundColor: color.primary,
    borderRadius: radius.md,
    color: color.primaryFg,
    display: "flex",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  page: {
    alignItems: "center",
    backgroundColor: color.bgSubtle,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    minHeight: "100dvh",
    paddingBlockEnd: 96,
    paddingBlockStart: { "@media (max-width: 860px)": 96, default: 240 },
    paddingInline: 16,
  },
  spinner: {
    animationDuration: "900ms",
    animationIterationCount: "infinite",
    animationName: spin,
    animationTimingFunction: "linear",
    color: color.fgMuted,
    display: "flex",
  },
});

/** Why the last attempt to sign in did not work. */
type Problem = "refused" | "failed";

/** Better Auth sends the browser back here with the reason in `error`. */
const Search = Schema.Struct({ error: Schema.optionalKey(Schema.String) });

const decodeSearch = Schema.decodeUnknownOption(Search);

const problemOf = (
  error: string | undefined,
  failed: boolean
): Problem | undefined => {
  if (failed) {
    return "failed";
  }

  if (error === undefined) {
    return undefined;
  }

  return error === EMAIL_NOT_ALLOWED ? "refused" : "failed";
};

/** Which way in is being tried right now. */
type Busy = "google" | "passkey";

const labelOf = (
  busy: Busy | undefined,
  problem: Problem | undefined
): string => {
  if (busy === "google") {
    return "Apro Google…";
  }

  return problem === "refused" ? "Usa un altro account" : "Accedi con Google";
};

const Notice = ({ problem }: { problem: Problem }) =>
  problem === "refused" ? (
    <Callout icon={<CircleAlert aria-hidden size={20} />} tone="danger">
      Questo account Google non può accedere.
    </Callout>
  ) : (
    <Callout icon={<WifiOff aria-hidden size={20} />} tone="danger">
      Accesso non riuscito. Riprova.
    </Callout>
  );

const Spinner = () => (
  <span {...stylex.props(styles.spinner)}>
    <LoaderCircle aria-hidden size={20} />
  </span>
);

const Login = () => {
  const { error } = Route.useSearch();
  const [busy, setBusy] = useState<Busy>();
  const [failed, setFailed] = useState(false);
  const passkeys = usePasskeySupport();

  const problem = problemOf(error, failed);

  const signIn = async () => {
    setBusy("google");
    setFailed(false);

    // On success the browser leaves for Google, so the button stays busy.
    if (!(await signInWithGoogle())) {
      setBusy(undefined);
      setFailed(true);
    }
  };

  const enterWithPasskey = async () => {
    setBusy("passkey");
    setFailed(false);

    const outcome = await signInWithPasskey();

    if (outcome === "done") {
      // A full load, so every page starts from the new session.
      globalThis.location.assign("/");

      return;
    }

    setBusy(undefined);
    setFailed(outcome === "failed");
  };

  return (
    <main {...stylex.props(styles.page)}>
      <Card kind="task" style={styles.card}>
        <div {...stylex.props(styles.head)}>
          <span {...stylex.props(styles.mark)}>
            <GraduationCap aria-hidden size={26} />
          </span>
          <Text as="h1" variant="h1">
            Maturità 2027
          </Text>
        </div>
        {problem === undefined ? null : (
          <div role="alert">
            <Notice problem={problem} />
          </div>
        )}
        <div {...stylex.props(styles.actions)}>
          <button
            disabled={busy !== undefined}
            onClick={() => {
              void signIn();
            }}
            type="button"
            {...stylex.props(styles.button)}
          >
            {busy === "google" ? <Spinner /> : <GoogleMark />}
            {labelOf(busy, problem)}
          </button>
          {passkeys ? (
            <button
              disabled={busy !== undefined}
              onClick={() => {
                void enterWithPasskey();
              }}
              type="button"
              {...stylex.props(styles.button)}
            >
              {busy === "passkey" ? (
                <Spinner />
              ) : (
                <KeyRound aria-hidden size={20} />
              )}
              Accedi con passkey
            </button>
          ) : null}
        </div>
      </Card>
    </main>
  );
};

// The router infers the search type from `validateSearch`, so it must come
// before the options that read it.
/* oxlint-disable sort-keys */
export const Route = createFileRoute("/accedi")({
  validateSearch: (search) =>
    Option.getOrElse(decodeSearch(search), (): typeof Search.Type => ({})),
  component: Login,
});
/* oxlint-enable sort-keys */
