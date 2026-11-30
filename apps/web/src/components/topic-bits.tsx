import type { TopicStage, TopicStatus } from "@diploma/core";
import { DAY_MS } from "@diploma/core";
import type { TagColor } from "@diploma/ui";
import { color } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import {
  Circle,
  CircleCheckBig,
  CircleDashed,
  Lock,
  RotateCcw,
} from "lucide-react";

const styles = stylex.create({
  done: { color: color.success },
  locked: { color: color.fgSubtle },
  open: { color: color.fgMuted },
  retry: { color: color.danger },
});

/** The words for each stage, as a learner reads them in lists. */
export const stageLabel = {
  examReady: "Pronto per l’esame",
  inProgress: "In corso",
  learned: "Appreso",
  mastered: "Padroneggiato",
  todo: "Da fare",
} as const satisfies Record<TopicStage, string>;

export const stageTag = {
  examReady: "success",
  inProgress: "accent",
  learned: "gray",
  mastered: "blue",
  todo: "gray",
} as const satisfies Record<TopicStage, TagColor>;

export interface StatusIconProps {
  readonly status: TopicStatus;
  readonly stage: TopicStage;
  readonly size?: number;
}

/** One icon per state of a topic. A locked topic shows a lock, never a warning. */
export const StatusIcon = ({ size = 20, stage, status }: StatusIconProps) => {
  if (status === "locked") {
    return (
      <Lock
        aria-label="Bloccato"
        size={size}
        {...stylex.props(styles.locked)}
      />
    );
  }

  if (status === "relearning" || status === "remediation") {
    return (
      <RotateCcw
        aria-label="Da recuperare"
        size={size}
        {...stylex.props(styles.retry)}
      />
    );
  }

  if (stage === "mastered" || stage === "examReady") {
    return (
      <CircleCheckBig
        aria-label={stageLabel[stage]}
        size={size}
        {...stylex.props(styles.done)}
      />
    );
  }

  if (stage === "learned" || stage === "inProgress") {
    return (
      <CircleDashed
        aria-label={stageLabel[stage]}
        size={size}
        {...stylex.props(styles.open)}
      />
    );
  }

  return (
    <Circle aria-label="Da fare" size={size} {...stylex.props(styles.open)} />
  );
};

/** When a review falls, in the fewest words: "oggi", "domani", "12 giorni". */
export const dueText = (dueAt: number | undefined, now: number): string => {
  if (dueAt === undefined) {
    return "";
  }

  const days = Math.ceil((dueAt - now) / DAY_MS);

  if (days <= 0) {
    return "oggi";
  }

  return days === 1 ? "domani" : `${days} giorni`;
};
