import { Progress as BaseProgress } from "@base-ui/react/progress";
import * as stylex from "@stylexjs/stylex";

import { color, motion, radius } from "./tokens.stylex.ts";

const styles = stylex.create({
  accent: { backgroundColor: color.accent },
  fillBase: {
    borderRadius: radius.full,
    height: "100%",
    transitionDuration: motion.slow,
    transitionProperty: "width",
    transitionTimingFunction: motion.easeOut,
  },
  mark: (share: number) => ({ insetInlineStart: `${share * 100}%` }),
  markBase: {
    backgroundColor: color.fgSubtle,
    height: 10,
    position: "absolute",
    top: -2,
    width: 2,
  },
  success: { backgroundColor: color.success },
  track: {
    backgroundColor: color.bgActive,
    borderRadius: radius.full,
    height: 6,
    position: "relative",
  },
  trackClip: { borderRadius: radius.full, height: "100%", overflow: "hidden" },
});

export interface ProgressProps {
  /** What the bar measures, for screen readers. */
  readonly label: string;
  readonly value: number;
  readonly max: number;
  /** Fixed marks on the scale, in the same unit as `value`. */
  readonly marks?: readonly number[];
  readonly tone?: "accent" | "success";
}

const NO_MARKS: readonly number[] = [];

/** A bar for exam readiness or a topic's level. It never measures mere activity. */
export const Progress = ({
  label,
  marks = NO_MARKS,
  max,
  tone = "accent",
  value,
}: ProgressProps) => (
  <BaseProgress.Root
    aria-label={label}
    max={max}
    value={Math.min(max, Math.max(0, value))}
    {...stylex.props(styles.track)}
  >
    <BaseProgress.Track {...stylex.props(styles.trackClip)}>
      <BaseProgress.Indicator
        {...stylex.props(styles.fillBase, styles[tone])}
      />
    </BaseProgress.Track>
    {marks.map((mark) => (
      <span
        key={mark}
        {...stylex.props(styles.markBase, styles.mark(mark / max))}
      />
    ))}
  </BaseProgress.Root>
);
