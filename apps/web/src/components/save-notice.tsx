import { Button, Callout } from "@diploma/ui";
import * as stylex from "@stylexjs/stylex";
import { CloudOff } from "lucide-react";

import { retrySaves, useLearner } from "../app/learner.ts";
import { useSyncStatus } from "../app/sync.ts";

const styles = stylex.create({
  row: {
    alignItems: "center",
    display: "flex",
    gap: 16,
    justifyContent: "space-between",
  },
  wrap: {
    marginInline: "auto",
    maxWidth: 720,
    paddingInline: 32,
    width: "100%",
  },
});

/**
 * Shown on every screen while an answer could not be written to the log. The
 * answer is kept and retried; this only says so, and offers to retry now.
 */
export const SaveNotice = () => {
  const learner = useLearner();

  const sync = useSyncStatus();

  if (learner.status === "failed") {
    return (
      <div role="alert" {...stylex.props(styles.wrap)}>
        Non riesco a leggere i progressi.{" "}
        <Button
          onClick={() => {
            globalThis.location.reload();
          }}
        >
          Riprova
        </Button>
      </div>
    );
  }

  if (learner.status !== "ready") {
    return null;
  }

  if (!learner.saveFailed && !learner.refreshFailed) {
    if (sync.auth || sync.upload || sync.download) {
      return (
        <output {...stylex.props(styles.wrap)}>
          {sync.auth
            ? "Sessione scaduta o account cambiato. Ricarica la pagina."
            : "Sincronizzazione sospesa. I dati locali restano sul dispositivo. Riprovo automaticamente."}
        </output>
      );
    }

    return null;
  }

  return (
    <div role="alert" {...stylex.props(styles.wrap)}>
      <Callout icon={<CloudOff aria-hidden size={18} />} tone="danger">
        <div {...stylex.props(styles.row)}>
          {learner.saveFailed
            ? "Salvataggio non riuscito. Non chiudere la pagina."
            : "Non riesco ad aggiornare i progressi."}
          <Button onClick={retrySaves}>Riprova</Button>
        </div>
      </Callout>
    </div>
  );
};
