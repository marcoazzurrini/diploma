import { Button, Callout, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, KeyRound, LogOut, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  addPasskey,
  authClient,
  deletePasskey,
  signOut,
} from "../app/account.ts";
import type { Viewer } from "../app/account.ts";
import { useLearner } from "../app/learner.ts";
import { recoverLegacy } from "../app/recovery.ts";
import { useSyncStatus } from "../app/sync.ts";
import { usePasskeySupport } from "../app/use-passkey-support.ts";
import { Shell } from "../components/shell.tsx";

const styles = stylex.create({
  add: { display: "flex", paddingBlock: 20 },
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
  heading: {
    borderBlockEndColor: color.border,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: 1,
    paddingBlockEnd: 8,
  },
  identity: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    minWidth: 0,
  },
  key: {
    alignItems: "center",
    backgroundColor: color.bgSubtle,
    borderRadius: radius.full,
    color: color.fgMuted,
    display: "flex",
    flexShrink: 0,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  name: { fontSize: 17, fontWeight: 500, lineHeight: "26px" },
  notice: { paddingBlockStart: 20 },
  row: {
    alignItems: "center",
    borderBlockEndColor: color.border,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: 1,
    display: "flex",
    gap: 16,
    paddingBlock: 20,
  },
  section: { display: "flex", flexDirection: "column" },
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
  const [failed, setFailed] = useState(false);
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
          void signOut().catch(() => {
            setFailed(true);
            setLeaving(false);
          });
        }}
      >
        <LogOut aria-hidden size={16} />
        {failed ? "Riprova a uscire" : "Esci"}
      </Button>
    </div>
  );
};

const day = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" });

/** What went wrong with the last passkey action. */
type PasskeyProblem = "add" | "delete";

const PROBLEM_TEXT: Record<PasskeyProblem, string> = {
  add: "Passkey non aggiunta. Riprova.",
  delete: "Passkey non eliminata. Riprova.",
};

const Passkeys = () => {
  const { data } = authClient.useListPasskeys();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<PasskeyProblem>();

  const add = async () => {
    setBusy(true);
    setProblem(undefined);

    const outcome = await addPasskey();

    setBusy(false);
    setProblem(outcome === "failed" ? "add" : undefined);
  };

  const remove = async (id: string) => {
    setBusy(true);
    setProblem(undefined);

    const removed = await deletePasskey(id);

    setBusy(false);
    setProblem(removed ? undefined : "delete");
  };

  return (
    <section {...stylex.props(styles.section)}>
      <Text as="h2" style={styles.heading} variant="title">
        Passkey
      </Text>
      {(data ?? []).map((passkey) => (
        <div key={passkey.id} {...stylex.props(styles.row)}>
          <span {...stylex.props(styles.key)}>
            <KeyRound aria-hidden size={20} />
          </span>
          <div {...stylex.props(styles.identity)}>
            <span {...stylex.props(styles.name)}>
              {passkey.name ?? "Passkey"}
            </span>
            <span {...stylex.props(styles.email)}>
              {day.format(new Date(passkey.createdAt))}
            </span>
          </div>
          <Button
            disabled={busy}
            onClick={() => {
              void remove(passkey.id);
            }}
          >
            <Trash2 aria-hidden size={16} />
            Elimina
          </Button>
        </div>
      ))}
      {problem === undefined ? null : (
        <div role="alert" {...stylex.props(styles.notice)}>
          <Callout icon={<CircleAlert aria-hidden size={20} />} tone="danger">
            {PROBLEM_TEXT[problem]}
          </Callout>
        </div>
      )}
      <div {...stylex.props(styles.add)}>
        <Button
          disabled={busy}
          onClick={() => {
            void add();
          }}
        >
          <Plus aria-hidden size={16} />
          Aggiungi passkey
        </Button>
      </div>
    </section>
  );
};

const Recover = ({ generation }: { generation: number }) => {
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">(
    "idle"
  );

  const recover = async () => {
    setState("busy");

    try {
      await recoverLegacy(generation);
      setState("done");
    } catch {
      setState("failed");
    }
  };

  return (
    <div>
      <p>
        Solo se questo browser era usato da te, recupera i progressi locali
        della versione precedente.
      </p>
      <Button
        disabled={state === "busy" || state === "done"}
        onClick={() => {
          void recover();
        }}
      >
        Recupera progressi precedenti
      </Button>
      {state === "done" ? (
        <p>Recupero completato. Attendi la sincronizzazione.</p>
      ) : null}
      {state === "failed" ? (
        <p role="alert">
          Recupero non riuscito. La copia originale è conservata.
        </p>
      ) : null}
    </div>
  );
};

const Settings = () => {
  const sync = useSyncStatus();
  const learner = useLearner();
  const { now } = Route.useLoaderData();
  const { viewer } = Route.useRouteContext();
  const passkeys = usePasskeySupport();

  return (
    <Shell learner={learner} now={now}>
      <div {...stylex.props(styles.column)}>
        <Text variant="h1">Impostazioni</Text>
        {viewer === undefined ? null : (
          <section {...stylex.props(styles.section)}>
            <Text as="h2" style={styles.heading} variant="title">
              Account
            </Text>
            <Account viewer={viewer} />
          </section>
        )}
        <section {...stylex.props(styles.section)}>
          <Text as="h2" style={styles.heading} variant="title">
            Progressi
          </Text>
          <p>
            {sync.last === 0
              ? "Nessun contatto con il server in questa sessione."
              : `Ultimo contatto: ${new Date(sync.last).toLocaleString("it-IT")}`}
          </p>
          {viewer?.legacyGeneration === undefined ? null : (
            <Recover generation={viewer.legacyGeneration} />
          )}
          {sync.pending > 0 ? (
            <p>Eventi in attesa di invio: {sync.pending}</p>
          ) : null}
          {learner.status === "ready" ? (
            <Button
              onClick={() => {
                const link = document.createElement("a");
                link.href = URL.createObjectURL(
                  new Blob(
                    [JSON.stringify({ version: 1, events: learner.events })],
                    { type: "application/json" }
                  )
                );
                link.download = "diploma-progressi.json";
                link.click();
                setTimeout(() => {
                  URL.revokeObjectURL(link.href);
                }, 1000);
              }}
            >
              Esporta progressi
            </Button>
          ) : null}
        </section>
        {viewer !== undefined && passkeys ? <Passkeys /> : null}
      </div>
    </Shell>
  );
};

export const Route = createFileRoute("/impostazioni")({
  component: Settings,
  loader: () => ({ now: Date.now() }),
});
