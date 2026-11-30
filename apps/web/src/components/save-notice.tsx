import { Button, Callout } from "@diploma/ui";
import * as stylex from "@stylexjs/stylex";
import { CloudOff } from "lucide-react";

import { retrySaves, useLearner } from "../app/learner.ts";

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

  if (learner.status !== "ready" || !learner.saveFailed) {
    return null;
  }

  return (
    <div role="alert" {...stylex.props(styles.wrap)}>
      <Callout icon={<CloudOff aria-hidden size={18} />} tone="danger">
        <div {...stylex.props(styles.row)}>
          Non riesco a salvare
          <Button onClick={retrySaves}>Riprova</Button>
        </div>
      </Callout>
    </div>
  );
};
