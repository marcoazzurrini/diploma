import { Button, Text, TextField } from "@diploma/ui";
import { color } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute } from "@tanstack/react-router";
import { useState, useTransition } from "react";
import type { SubmitEvent } from "react";

import { authClient } from "../app/account.ts";
import { useLearner } from "../app/learner.ts";
import { Shell } from "../components/shell.tsx";

const styles = stylex.create({
  actions: {
    alignItems: "center",
    display: "flex",
    gap: 12,
    justifyContent: "flex-end",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 40,
    maxWidth: 480,
    width: "100%",
  },
  form: { display: "flex", flexDirection: "column", gap: 16 },
  problem: { color: color.danger, fontSize: 14, lineHeight: "20px" },
  row: {
    alignItems: "center",
    display: "flex",
    gap: 16,
    justifyContent: "space-between",
  },
  section: { display: "flex", flexDirection: "column", gap: 16 },
});

/** What went wrong, in words the learner can act on. */
const problems = {
  refused: "Questo indirizzo non può creare un account.",
  unreachable: "Non riesco a collegarmi. Riprova.",
  wrong: "Email o password non corretti.",
} as const;

type Problem = keyof typeof problems;

const problemOf = (status: number | undefined, creating: boolean): Problem => {
  if (status === 403) {
    return "refused";
  }

  if (status === undefined || status >= 500) {
    return "unreachable";
  }

  return creating ? "refused" : "wrong";
};

/** Sign in, or create the account the first time. An account is only needed to sync devices. */
const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState<Problem>();
  const [busy, startTransition] = useTransition();

  const submit = (creating: boolean) => {
    startTransition(async () => {
      const { error } = creating
        ? await authClient.signUp.email({
            email,
            name: email.split("@")[0] ?? email,
            password,
          })
        : await authClient.signIn.email({ email, password });

      setProblem(
        error === null ? undefined : problemOf(error.status, creating)
      );
    });
  };

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit(false);
  };

  return (
    <form onSubmit={onSubmit} {...stylex.props(styles.form)}>
      <TextField
        autoComplete="email"
        label="Email"
        onChange={setEmail}
        type="email"
        value={email}
      />
      <TextField
        autoComplete="current-password"
        label="Password"
        onChange={setPassword}
        type="password"
        value={password}
      />
      {problem === undefined ? null : (
        <span role="alert" {...stylex.props(styles.problem)}>
          {problems[problem]}
        </span>
      )}
      <div {...stylex.props(styles.actions)}>
        <Button
          disabled={busy}
          onClick={() => {
            submit(true);
          }}
        >
          Crea account
        </Button>
        <Button disabled={busy} type="submit" variant="primary">
          Accedi
        </Button>
      </div>
    </form>
  );
};

const Settings = () => {
  const learner = useLearner();
  const { now } = Route.useLoaderData();
  const session = authClient.useSession();
  const user = session.data?.user;

  return (
    <Shell learner={learner} now={now}>
      <div {...stylex.props(styles.column)}>
        <Text variant="h1">Impostazioni</Text>
        <section {...stylex.props(styles.section)}>
          <Text as="h2" variant="title">
            Account
          </Text>
          {user === undefined ? (
            <LoginForm />
          ) : (
            <div {...stylex.props(styles.row)}>
              <Text variant="body">{user.email}</Text>
              <Button
                onClick={() => {
                  void authClient.signOut();
                }}
              >
                Esci
              </Button>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
};

export const Route = createFileRoute("/impostazioni")({
  component: Settings,
  loader: () => ({ now: Date.now() }),
});
