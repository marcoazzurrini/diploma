import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { color, font, radius } from "./tokens.stylex.ts";

const styles = stylex.create({
  root: {
    alignItems: "center",
    borderRadius: radius.xs,
    display: "inline-flex",
    fontFamily: font.sans,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    paddingBlock: 1,
    paddingInline: 8,
    whiteSpace: "nowrap",
  },
});

/** Fill and text colour of each tag colour. A subject owns one of them. */
export const tagColors = stylex.create({
  accent: { backgroundColor: color.accentSubtle, color: color.accentText },
  blue: { backgroundColor: color.tagBlueBg, color: color.tagBlueFg },
  brown: { backgroundColor: color.tagBrownBg, color: color.tagBrownFg },
  danger: { backgroundColor: color.dangerSubtle, color: color.danger },
  gray: { backgroundColor: color.tagGrayBg, color: color.tagGrayFg },
  green: { backgroundColor: color.tagGreenBg, color: color.tagGreenFg },
  orange: { backgroundColor: color.tagOrangeBg, color: color.tagOrangeFg },
  pink: { backgroundColor: color.tagPinkBg, color: color.tagPinkFg },
  purple: { backgroundColor: color.tagPurpleBg, color: color.tagPurpleFg },
  red: { backgroundColor: color.tagRedBg, color: color.tagRedFg },
  success: { backgroundColor: color.successSubtle, color: color.success },
  warning: { backgroundColor: color.warningSubtle, color: color.warning },
  yellow: { backgroundColor: color.tagYellowBg, color: color.tagYellowFg },
});

export type TagColor = keyof typeof tagColors;

export interface TagProps {
  readonly color?: TagColor;
  readonly children: ReactNode;
}

export const Tag = ({ children, color: tone = "gray" }: TagProps) => (
  <span {...stylex.props(styles.root, tagColors[tone])}>{children}</span>
);

export interface IconTileProps {
  readonly color: TagColor;
  readonly size?: number;
  readonly children: ReactNode;
}

const tile = stylex.create({
  root: {
    alignItems: "center",
    borderRadius: radius.md,
    display: "flex",
    flexShrink: 0,
    justifyContent: "center",
  },
  size: (size: number) => ({ height: size, width: size }),
});

/** The square that holds a subject's icon, in the subject's colour. */
export const IconTile = ({
  children,
  color: tone,
  size = 40,
}: IconTileProps) => (
  <span {...stylex.props(tile.root, tile.size(size), tagColors[tone])}>
    {children}
  </span>
);
