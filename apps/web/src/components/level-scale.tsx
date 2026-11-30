import { EXAM_LEVEL, LEARNED_RATING } from "@diploma/core";
import type { TagColor } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

import { formatLevel } from "../app/format.ts";

const fills = stylex.create({
  blue: { backgroundColor: color.tagBlueFg },
  brown: { backgroundColor: color.tagBrownFg },
  gray: { backgroundColor: color.tagGrayFg },
  green: { backgroundColor: color.tagGreenFg },
  orange: { backgroundColor: color.tagOrangeFg },
  pink: { backgroundColor: color.tagPinkFg },
  purple: { backgroundColor: color.tagPurpleFg },
  red: { backgroundColor: color.tagRedFg },
  yellow: { backgroundColor: color.tagYellowFg },
});

export type SubjectColor = keyof typeof fills;

/** The strong colour of a subject, for bars and fills. */
export const subjectFill = (tone: SubjectColor) => fills[tone];

export const subjectTag = (tone: SubjectColor): TagColor => tone;

const styles = stylex.create({
  at: (share: number) => ({ insetInlineStart: `${share * 100}%` }),
  fill: { borderRadius: radius.full, height: 6, position: "absolute", top: 5 },
  head: { alignItems: "center", display: "flex" },
  label: {
    color: color.fgMuted,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.04em",
    lineHeight: "16px",
    textTransform: "uppercase",
  },
  mark: {
    backgroundColor: color.fg,
    borderRadius: 1,
    height: 16,
    position: "absolute",
    top: 0,
    width: 2,
  },
  markLabel: {
    color: color.fgMuted,
    fontSize: 13,
    lineHeight: "18px",
    position: "absolute",
    transform: "translateX(-50%)",
  },
  marks: { height: 18, position: "relative" },
  root: {
    display: "flex",
    flexDirection: "column",
    fontFamily: font.sans,
    gap: 6,
  },
  track: {
    backgroundColor: color.bgActive,
    borderRadius: radius.full,
    height: 6,
    insetInline: 0,
    position: "absolute",
    top: 5,
  },
  trackBox: { height: 16, position: "relative" },
  value: {
    color: color.fg,
    fontSize: 15,
    fontWeight: 600,
    marginInlineStart: "auto",
  },
  width: (share: number) => ({ width: `${share * 100}%` }),
});

export interface LevelScaleProps {
  readonly rating: number;
  readonly color: SubjectColor;
}

/**
 * A topic's level from 0 to 10, with the two marks it is judged against:
 * learned and exam level.
 */
export const LevelScale = ({ color: tone, rating }: LevelScaleProps) => (
  <div {...stylex.props(styles.root)}>
    <div {...stylex.props(styles.head)}>
      <span {...stylex.props(styles.label)}>Livello</span>
      <span {...stylex.props(styles.value)}>{formatLevel(rating)}</span>
    </div>
    <div aria-hidden {...stylex.props(styles.trackBox)}>
      <span {...stylex.props(styles.track)} />
      <span
        {...stylex.props(styles.fill, fills[tone], styles.width(rating / 10))}
      />
      <span {...stylex.props(styles.mark, styles.at(LEARNED_RATING / 10))} />
      <span {...stylex.props(styles.mark, styles.at(EXAM_LEVEL / 10))} />
    </div>
    <div aria-hidden {...stylex.props(styles.marks)}>
      <span {...stylex.props(styles.markLabel, styles.at(LEARNED_RATING / 10))}>
        appreso
      </span>
      <span {...stylex.props(styles.markLabel, styles.at(EXAM_LEVEL / 10))}>
        esame
      </span>
    </div>
  </div>
);
